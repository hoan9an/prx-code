import {
  CONCRETE_THEME_CLASS_NAMES,
  THEME_REGISTRY,
  resolveConcreteTheme,
  resolveThemePolarity,
  type Theme,
} from "@zcode/shared";
import type {
  WebRemoteControlDeviceGroup,
  WebRemoteControlDeviceListAccount,
} from "#src/web-remote-control/contract.js";

export interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export const THEME_STORAGE_KEY = "zcode-theme";
export const INSTALL_DISMISSED_KEY = "prx-remote-install-dismissed";
export const AUTO_POLL_INTERVAL_MS = 15_000;

export type ThemeCyclePref = "system" | "light" | "dark";

export const copyByLocale = {
  "zh-CN": {
    title: "选择电脑",
    switchAccount: "切换",
    switchAccountFallback: "切换账号",
    refresh: "刷新",
    loading: "正在加载设备…",
    online: "在线",
    offline: "离线",
    unnamed: "未命名设备",
    connections: (count: number) => `${count} 个连接`,
    activeSessions: (count: number) => `${count} 个控制端`,
    lastSeen: (rel: string) => `上次在线 ${rel}`,
    notFound: "没看到你的电脑？在电脑端 PRX Code 登录同一账号并开启远程控制，然后刷新。",
    emptyTitle: "暂无设备",
    emptyDescription: "在电脑端登录同一账号并开启 Web 远程控制，然后刷新列表。",
    error: "无法加载设备，请检查网络后刷新。",
    networkOffline: "当前网络已断开，恢复联网后将自动刷新。",
    rename: "重命名",
    renameTitle: "重命名设备",
    renameDesc: "设置便于识别的别名，留空则恢复电脑主机名。",
    renamePlaceholder: "例如：公司台式机 / 家里笔记本",
    save: "保存",
    cancel: "取消",
    remove: "移除",
    removeTitle: "移除设备？",
    removeDesc: (name: string) => `将从当前账号移除「${name}」。如果电脑仍在线，连接将被断开。`,
    clearOffline: "清理离线",
    clearing: "清理中…",
    installTitle: "安装为应用",
    installDesc: "添加到主屏幕，启动更快并全屏运行。",
    installCta: "安装",
    iosInstallDesc: "点击浏览器「分享」→「添加到主屏幕」即可作为应用使用。",
    dismiss: "忽略",
    themeLabel: { system: "主题：跟随系统", light: "主题：浅色", dark: "主题：深色" },
    dashboard: "VibePRX 控制台",
    downloadApp: "下载桌面版",
    actionFailed: "操作失败，请稍后重试。",
    controllingBy: (label: string) => `控制中：${label}`,
    kickTerminal: "断开",
    kickConfirmTitle: "断开远程设备？",
  },
  "en-US": {
    title: "Choose a computer",
    switchAccount: "Switch",
    switchAccountFallback: "Switch account",
    refresh: "Refresh",
    loading: "Loading devices…",
    online: "Online",
    offline: "Offline",
    unnamed: "Unnamed device",
    connections: (count: number) => `${count} connections`,
    activeSessions: (count: number) => `${count} active`,
    lastSeen: (rel: string) => `last seen ${rel}`,
    notFound:
      "Don't see your computer? Sign in to PRX Code on it with the same account, turn on remote control, then refresh.",
    emptyTitle: "No devices yet",
    emptyDescription:
      "Sign in with the same account on your computer, enable Web remote control, then refresh this list.",
    error: "Could not load devices. Check your connection and refresh.",
    networkOffline: "You are offline. Devices will refresh automatically once back online.",
    rename: "Rename",
    renameTitle: "Rename device",
    renameDesc: "Give this computer a friendly label. Leave empty to restore the default hostname.",
    renamePlaceholder: "e.g. Work Desktop / Home Laptop",
    save: "Save",
    cancel: "Cancel",
    remove: "Remove",
    removeTitle: "Remove device?",
    removeDesc: (name: string) => `Remove "${name}" from your account. Any active remote session on it will disconnect.`,
    clearOffline: "Clear offline",
    clearing: "Clearing…",
    installTitle: "Install PRX Remote",
    installDesc: "Add to your home screen for instant full-screen access.",
    installCta: "Install",
    iosInstallDesc: "Tap Share → Add to Home Screen in Safari to install as an app.",
    dismiss: "Dismiss",
    themeLabel: { system: "Theme: System", light: "Theme: Light", dark: "Theme: Dark" },
    dashboard: "VibePRX Dashboard",
    downloadApp: "Get desktop app",
    actionFailed: "Action failed. Please try again.",
    controllingBy: (label: string) => `Active: ${label}`,
    kickTerminal: "Disconnect",
    kickConfirmTitle: "Disconnect remote device?",
  },
  "vi-VN": {
    title: "Chọn máy tính",
    switchAccount: "Đổi",
    switchAccountFallback: "Đổi tài khoản",
    refresh: "Làm mới",
    loading: "Đang tải danh sách…",
    online: "Trực tuyến",
    offline: "Ngoại tuyến",
    unnamed: "Thiết bị chưa đặt tên",
    connections: (count: number) => `${count} phiên`,
    activeSessions: (count: number) => `${count} đang điều khiển`,
    lastSeen: (rel: string) => `hoạt động ${rel}`,
    notFound:
      "Chưa thấy máy tính? Hãy đăng nhập PRX Code bằng cùng tài khoản VibePRX trên máy đó, bật Điều khiển từ xa rồi làm mới.",
    emptyTitle: "Chưa có thiết bị nào",
    emptyDescription:
      "Đăng nhập cùng tài khoản trên PRX Code máy tính, bật Điều khiển từ xa qua Web rồi làm mới danh sách.",
    error: "Không tải được danh sách thiết bị. Kiểm tra mạng và thử lại.",
    networkOffline: "Thiết bị đang mất mạng. Sẽ tự động làm mới khi có kết nối lại.",
    rename: "Đổi tên",
    renameTitle: "Đổi tên thiết bị",
    renameDesc: "Đặt tên gợi nhớ cho máy tính này. Để trống để dùng lại tên gốc.",
    renamePlaceholder: "VD: Máy bàn công ty / Laptop cá nhân",
    save: "Lưu",
    cancel: "Hủy",
    remove: "Xóa",
    removeTitle: "Xóa thiết bị?",
    removeDesc: (name: string) => `Xóa "${name}" khỏi tài khoản. Nếu máy đang kết nối thì phiên điều khiển sẽ ngắt.`,
    clearOffline: "Dọn ngoại tuyến",
    clearing: "Đang dọn…",
    installTitle: "Cài đặt PRX Remote",
    installDesc: "Thêm vào màn hình chính để mở nhanh toàn màn hình như app.",
    installCta: "Cài đặt",
    iosInstallDesc: "Nhấn nút Chia sẻ → Thêm vào màn hình chính trong Safari để cài như app.",
    dismiss: "Đóng",
    themeLabel: { system: "Giao diện: Tự động", light: "Giao diện: Sáng", dark: "Giao diện: Tối" },
    dashboard: "Bảng điều khiển",
    downloadApp: "Tải PRX Code",
    actionFailed: "Thao tác thất bại, vui lòng thử lại.",
    controllingBy: (label: string) => `Đang điều khiển: ${label}`,
    kickTerminal: "Ngắt",
    kickConfirmTitle: "Ngắt thiết bị đang điều khiển?",
  },
};

export type DeviceListCopy = (typeof copyByLocale)["en-US"];

export const PROVIDER_LABELS: Record<WebRemoteControlDeviceListAccount["provider"], string> = {
  zai: "Z.ai",
  zai_cn: "Z.ai",
  bigmodel: "BigModel",
};

export function readInitialThemePref(): ThemeCyclePref {
  try {
    const raw = localStorage.getItem(THEME_STORAGE_KEY);
    if (raw === "system") return "system";
    if (raw === "zai-light" || raw === "light" || raw === "prx-warm-parchment" || raw === "prx-high-contrast-light") {
      return "light";
    }
    return "dark";
  } catch {
    return "dark";
  }
}

export function applyWebRemoteTheme(pref: ThemeCyclePref): void {
  const systemDark =
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-color-scheme: dark)").matches === true;
  const target: Theme =
    pref === "system" ? "system" : pref === "light" ? "zai-light" : "prx-obsidian-gold";
  const polarity = resolveThemePolarity(target, systemDark);
  const concrete =
    target === "system" ? (systemDark ? "prx-obsidian-gold" : "zai-light") : resolveConcreteTheme(target, systemDark);
  const bg = THEME_REGISTRY[concrete]?.bg ?? (polarity === "dark" ? "#111113" : "#f8f8f8");
  const rootEl = document.documentElement;
  rootEl.classList.toggle("dark", polarity === "dark");
  for (const cls of CONCRETE_THEME_CLASS_NAMES) rootEl.classList.remove(cls);
  rootEl.classList.add(`theme-${concrete}`);
  rootEl.setAttribute("data-zcode-browser-theme-surface", polarity);
  rootEl.setAttribute("data-zcode-bootstrap-theme", polarity);
  rootEl.style.colorScheme = polarity;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", bg);
  document.querySelector('meta[name="color-scheme"]')?.setAttribute("content", polarity);
  try {
    localStorage.setItem(THEME_STORAGE_KEY, target);
  } catch {}
}

export function isStandaloneMode(): boolean {
  if (typeof window === "undefined") return true;
  return (
    window.matchMedia?.("(display-mode: standalone)").matches === true ||
    (window.navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

export function isIosSafari(): boolean {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent;
  return /iphone|ipad|ipod/i.test(ua) && /safari/i.test(ua) && !/crios|fxios|edgios/i.test(ua);
}

export function groupSids(device: WebRemoteControlDeviceGroup): string[] {
  const sids = new Set<string>();
  for (const c of device.onlineConnections) sids.add(c.device_sid);
  for (const c of device.offlineConnections ?? []) sids.add(c.device_sid);
  return [...sids];
}
