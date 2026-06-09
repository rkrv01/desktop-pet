import { ref } from "vue";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { LogicalPosition } from "@tauri-apps/api/dpi";
import type { PetState, PetDirection } from "./usePetState";

const appWindow = getCurrentWindow();
const PET_SIZE = 200;
const WALK_SPEED = 1.5;
const JUMP_HEIGHT = 80;

export function usePetMovement() {
  const x = ref(0);
  const y = ref(0);
  const yOffset = ref(0);
  let monitorWidth = 1920;
  let baseY = 0;
  let initialized = false;

  async function initPosition() {
    if (initialized) return;
    try {
      // @ts-ignore - availableMonitors exists but types may not be loaded
      const monitors = await appWindow.availableMonitors();
      if (monitors.length > 0) {
        const primary = monitors[0];
        monitorWidth = primary.size.width;
        x.value = Math.floor(monitorWidth / 2 - PET_SIZE / 2);
        baseY = primary.position.y + primary.size.height - PET_SIZE - 50;
        y.value = baseY;
        initialized = true;
      }
    } catch (e) {
      console.error("Failed to get monitor info:", e);
    }
  }

  async function update(
    state: PetState,
    direction: PetDirection,
    deltaTime: number,
    jumpDuration: number,
    jumpStartTimeFn: () => number
  ) {
    let newX = x.value;
    let newYOffset = 0;

    if (state === "walking") {
      const dir = direction === "right" ? 1 : -1;
      newX = x.value + WALK_SPEED * dir * (deltaTime / 16);

      if (newX <= 0) {
        newX = 0;
        return { hitBoundary: true };
      }
      if (newX >= monitorWidth - PET_SIZE) {
        newX = monitorWidth - PET_SIZE;
        return { hitBoundary: true };
      }
    }

    if (state === "jumping") {
      const elapsed = Date.now() - jumpStartTimeFn();
      const progress = Math.min(elapsed / jumpDuration, 1);
      newYOffset = -JUMP_HEIGHT * Math.sin(Math.PI * progress);
    }

    x.value = newX;
    yOffset.value = newYOffset;

    try {
      await appWindow.setPosition(
        new LogicalPosition(Math.round(x.value), Math.round(y.value + yOffset.value))
      );
    } catch (e) {
      console.error("Failed to set position:", e);
    }

    return { hitBoundary: false };
  }

  async function setPositionManual(newX: number, newY: number) {
    x.value = newX;
    y.value = newY;
    baseY = newY;
    await appWindow.setPosition(new LogicalPosition(newX, newY));
  }

  return {
    x,
    y,
    yOffset,
    initPosition,
    update,
    setPositionManual,
    PET_SIZE,
  };
}
