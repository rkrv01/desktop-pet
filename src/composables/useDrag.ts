import { ref } from "vue";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { LogicalPosition } from "@tauri-apps/api/dpi";

const appWindow = getCurrentWindow();

export function useDrag(onDragStart?: () => void, onDragEnd?: () => void) {
  const isDragging = ref(false);
  let startX = 0;
  let startY = 0;
  let windowStartX = 0;
  let windowStartY = 0;

  async function onMouseDown(e: MouseEvent) {
    isDragging.value = true;
    startX = e.screenX;
    startY = e.screenY;

    try {
      const pos = await appWindow.outerPosition();
      windowStartX = pos.x;
      windowStartY = pos.y;
    } catch {
      windowStartX = 0;
      windowStartY = 0;
    }

    onDragStart?.();

    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
  }

  async function onMouseMove(e: MouseEvent) {
    if (!isDragging.value) return;
    const dx = e.screenX - startX;
    const dy = e.screenY - startY;
    await appWindow.setPosition(
      new LogicalPosition(windowStartX + dx, windowStartY + dy)
    );
  }

  function onMouseUp() {
    isDragging.value = false;
    onDragEnd?.();
    window.removeEventListener("mousemove", onMouseMove);
    window.removeEventListener("mouseup", onMouseUp);
  }

  return {
    isDragging,
    onMouseDown,
  };
}
