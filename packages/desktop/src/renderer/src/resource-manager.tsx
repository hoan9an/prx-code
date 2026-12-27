import { createRoot } from "react-dom/client";
import type {
  NetworkCaptureBridge,
  ResourceUsageSnapshot,
  StorageManagementBridge,
} from "@zcode/shared";
import "@zcode/ui/styles.css";
import {
  ResourceManagerApp,
  ZCodeIntlProvider,
  applyUiFontSizePx,
  loadUiFontSizePx,
  subscribeToUiFontSizeStorageChanges,
} from "@zcode/ui";

declare global {
  interface Window {
    resourceManager?: {
      getSnapshot: () => Promise<ResourceUsageSnapshot>;
      setSamplingActive: (active: boolean) => void;
      storage?: StorageManagementBridge;
      network?: NetworkCaptureBridge;
    };
  }
}

const DARK_THEMES = new Set([
  "dark",
  "zai-dark",
  "prx-obsidian-gold",
  "prx-midnight-blue",
  "prx-catppuccin-mocha",
  "prx-forest-slate",
]);
const CONCRETE_THEMES = [
  "zai-dark",
  "zai-light",
  "prx-obsidian-gold",
  "prx-midnight-blue",
  "prx-catppuccin-mocha",
  "prx-forest-slate",
  "prx-warm-parchment",
  "prx-high-contrast-light",
] as const;

function resolveTheme(theme: string): "light" | "dark" {
  if (theme === "system") {
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  return DARK_THEMES.has(theme) ? "dark" : "light";
}

function applyResourceManagerTheme(): void {
  const savedTheme = localStorage.getItem("zcode-theme") ?? "zai-dark";
  const resolvedTheme = resolveTheme(savedTheme);
  const appliedTheme =
    savedTheme === "system"
      ? resolvedTheme === "dark"
        ? "zai-dark"
        : "zai-light"
      : savedTheme === "dark"
        ? "zai-dark"
        : savedTheme === "light"
          ? "zai-light"
          : (CONCRETE_THEMES as readonly string[]).includes(savedTheme)
            ? savedTheme
            : "zai-dark";
  document.documentElement.classList.toggle("dark", resolvedTheme === "dark");
  for (const id of CONCRETE_THEMES) {
    document.documentElement.classList.toggle(`theme-${id}`, appliedTheme === id);
  }
}

applyResourceManagerTheme();
// 资源管理器不创建主窗口的 Zustand store，text-ui-* 无法自动获得持久化基准。
// 首屏前显式应用，运行中再由 storage 事件同步，且不改变 html font-size 或接入业务 Host。
applyUiFontSizePx(loadUiFontSizePx());
subscribeToUiFontSizeStorageChanges();

const root = document.getElementById("root");
if (root) {
  createRoot(root).render(
    // 语言沿用主窗口写入 localStorage 的偏好；不接 settingService，避免独立窗口再起一份 RPC。
    <ZCodeIntlProvider>
      <ResourceManagerApp
        setSamplingActive={window.resourceManager?.setSamplingActive}
        getSnapshot={
          window.resourceManager ? () => window.resourceManager!.getSnapshot() : undefined
        }
        storage={window.resourceManager?.storage}
        network={window.resourceManager?.network}
      />
    </ZCodeIntlProvider>,
  );
}
