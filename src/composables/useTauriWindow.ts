import { getCurrentWindow } from "@tauri-apps/api/window";
import { LogicalPosition } from "@tauri-apps/api/dpi";

const appWindow = getCurrentWindow();

export function useTauriWindow() {
  async function setPosition(x: number, y: number) {
    await appWindow.setPosition(new LogicalPosition(x, y));
  }

  async function getPosition() {
    return await appWindow.outerPosition();
  }

  async function getMonitorSize() {
    // @ts-ignore - availableMonitors exists but types may not be loaded
    const monitors = await appWindow.availableMonitors();
    if (monitors.length > 0) {
      const primary = monitors[0];
      return {
        x: primary.position.x,
        y: primary.position.y,
        width: primary.size.width,
        height: primary.size.height,
      };
    }
    return { x: 0, y: 0, width: 1920, height: 1080 };
  }

  async function setAlwaysOnTop(always: boolean) {
    await appWindow.setAlwaysOnTop(always);
  }

  return {
    setPosition,
    getPosition,
    getMonitorSize,
    setAlwaysOnTop,
  };
}
