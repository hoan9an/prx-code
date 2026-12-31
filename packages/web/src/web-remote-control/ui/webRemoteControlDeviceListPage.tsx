import { useEffect, useState } from "react";
import {
  ChevronRightIcon,
  DownloadIcon,
  LaptopIcon,
  MonitorIcon,
  MoonIcon,
  PencilIcon,
  RefreshCwIcon,
  SunIcon,
  Trash2Icon,
  WifiOffIcon,
  XIcon,
} from "lucide-react";
import {
  CONCRETE_THEME_CLASS_NAMES,
  THEME_REGISTRY,
  resolveConcreteTheme,
  resolveThemePolarity,
  type Theme,
} from "@zcode/shared";
import { Button } from "@zcode/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@zcode/ui/dialog";
import { DevicePlatformIcon, getDevicePlatformLabel } from "@zcode/ui/device-platform-icon";
import { isVibePrxWebHost } from "#src/auth/vibePrxWebAuth.js";
import { WebRemoteControlBrand } from "#src/web-remote-control/ui/webRemoteControlBrand.js";
import {
  WebRemoteControlConnectionSheet,
  WebRemoteControlDeviceRow,
  formatRelativeTime,
} from "#src/web-remote-control/ui/webRemoteControlConnectionSheet.js";
import { WebRemoteControlSwitchAccountDialog } from "#src/web-remote-control/ui/webRemoteControlSwitchAccountDialog.js";
import type {
  WebRemoteControlDeviceGroup,
  WebRemoteControlDeviceListAccount,
  WebRemoteControlDeviceListView,
} from "#src/web-remote-control/contract.js";
import type { WebRemoteControlScreenLocale } from "#src/web-remote-control/domain/webRemoteControlScreenCopy.js";

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const THEME_STORAGE_KEY = "zcode-theme";
const INSTALL_DISMISSED_KEY = "prx-remote-install-dismissed";
const AUTO_POLL_INTERVAL_MS = 15_000;

type ThemeCyclePref = "system" | "light" | "dark";

const copyByLocale = {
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

type DeviceListCopy = (typeof copyByLocale)["en-US"];

const PROVIDER_LABELS: Record<WebRemoteControlDeviceListAccount["provider"], string> = {
  zai: "Z.ai",
  zai_cn: "Z.ai",
  bigmodel: "BigModel",
};

function readInitialThemePref(): ThemeCyclePref {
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

function applyWebRemoteTheme(pref: ThemeCyclePref): void {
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

function isStandaloneMode(): boolean {
  if (typeof window === "undefined") return true;
  return (
    window.matchMedia?.("(display-mode: standalone)").matches === true ||
    (window.navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

function isIosSafari(): boolean {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent;
  return /iphone|ipad|ipod/i.test(ua) && /safari/i.test(ua) && !/crios|fxios|edgios/i.test(ua);
}

function groupSids(device: WebRemoteControlDeviceGroup): string[] {
  const sids = new Set<string>();
  for (const c of device.onlineConnections) sids.add(c.device_sid);
  for (const c of device.offlineConnections ?? []) sids.add(c.device_sid);
  return [...sids];
}

interface WebRemoteControlDeviceListPageProps {
  view: WebRemoteControlDeviceListView;
  locale: WebRemoteControlScreenLocale;
  onSelect(sid: string): void;
  onRefresh(): void;
  onSwitchAccount(): void;
  onRenameDevice?: (sids: string[], name: string) => Promise<boolean>;
  onDeleteDevice?: (sids: string[]) => Promise<boolean>;
  onPruneOffline?: () => Promise<number | null>;
  onKickTerminal?: (deviceSid: string, terminalSid: string) => Promise<boolean>;
  now?: () => number;
}

function SectionHeader({
  label,
  count,
  action,
}: {
  label: string;
  count: number;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-2 px-1 pb-2 pt-6">
      <h2 className="flex items-baseline gap-1.5 text-ui-sm font-medium text-foreground-subtle">
        {label}
        <span className="text-foreground-subtlest">{count}</span>
      </h2>
      {action}
    </div>
  );
}

function DeviceTile({ platform, online }: { platform?: string; online: boolean }) {
  return (
    <span className="relative flex size-9 shrink-0 items-center justify-center rounded-xl border border-border/70 bg-surface text-foreground">
      <DevicePlatformIcon platform={platform} className="size-[18px]" />
      {online ? (
        <span
          aria-hidden="true"
          className="absolute -bottom-0.5 -right-0.5 size-2.5 rounded-full bg-success shadow-[0_0_8px_rgba(34,197,94,0.7)] ring-2 ring-card"
        />
      ) : null}
    </span>
  );
}

function describeDevice(
  device: WebRemoteControlDeviceGroup,
  copy: DeviceListCopy,
  locale: WebRemoteControlScreenLocale,
  nowMs: number,
  showId: boolean,
): string {
  const platform = getDevicePlatformLabel(device.platform);
  const online = device.onlineConnections.length > 0;
  const single = device.onlineConnections.length === 1 ? device.onlineConnections[0] : undefined;
  const version = single?.meta.version?.trim();
  const activeCount = device.activeTerminalCount ?? 0;
  const controllerTerm = device.activeTerminals?.find((t) => t.is_controller);
  const parts = online
    ? [
        platform,
        version ? `PRX Code ${version}` : undefined,
        controllerTerm
          ? copy.controllingBy(controllerTerm.label)
          : activeCount > 0
            ? copy.activeSessions(activeCount)
            : undefined,
      ]
    : [
        platform,
        device.lastSeenAt
          ? copy.lastSeen(formatRelativeTime(device.lastSeenAt, locale, nowMs))
          : copy.offline,
      ];
  const filtered = parts.filter((part): part is string => Boolean(part));
  if (filtered.length === 0) filtered.push(online ? copy.online : copy.offline);
  if (showId) filtered.push(`ID ${device.deviceMid.slice(0, 8)}`);
  return filtered.join(" · ");
}

function DeviceSection({
  label,
  devices,
  copy,
  locale,
  nowMs,
  selectable,
  headerAction,
  canRename,
  canDelete,
  onOpen,
  onRequestRename,
  onRequestDelete,
  onKickTerminal,
  busyKickSid,
}: {
  label: string;
  devices: WebRemoteControlDeviceGroup[];
  copy: DeviceListCopy;
  locale: WebRemoteControlScreenLocale;
  nowMs: number;
  selectable: boolean;
  headerAction?: React.ReactNode;
  canRename: boolean;
  canDelete: boolean;
  onOpen(device: WebRemoteControlDeviceGroup): void;
  onRequestRename(device: WebRemoteControlDeviceGroup): void;
  onRequestDelete(device: WebRemoteControlDeviceGroup): void;
  onKickTerminal?: (deviceSid: string, terminalSid: string) => void;
  busyKickSid?: string | null;
}) {
  if (devices.length === 0) return null;
  const nameCounts = new Map<string, number>();
  for (const device of devices) {
    const name = device.name || copy.unnamed;
    nameCounts.set(name, (nameCounts.get(name) ?? 0) + 1);
  }
  return (
    <section>
      <SectionHeader label={label} count={devices.length} action={headerAction} />
      <ul className="overflow-hidden rounded-2xl border border-card-border bg-card shadow-xs">
        {devices.map((device, index) => {
          const name = device.name || copy.unnamed;
          const online = device.onlineConnections.length > 0;
          const multiple = device.onlineConnections.length > 1;
          const hasSids = groupSids(device).length > 0;
          const showActions = hasSids && (canRename || (!online && canDelete));
          const activeTerms = online && device.activeTerminals ? device.activeTerminals : [];
          return (
            <li
              key={device.deviceMid}
              className={index > 0 ? "border-t border-border" : ""}
            >
              <div className="flex items-stretch">
              <WebRemoteControlDeviceRow
                first
                disabled={!online || !selectable}
                onClick={() => onOpen(device)}
                dimmed={!online}
                leading={<DeviceTile platform={device.platform} online={online} />}
                trailing={
                  online ? (
                    <ChevronRightIcon
                      aria-hidden="true"
                      className="size-4 shrink-0 text-foreground-subtlest"
                    />
                  ) : null
                }
              >
                <span className="flex min-w-0 items-center gap-1.5">
                  <span className="min-w-0 truncate text-ui-base font-medium">{name}</span>
                  {multiple ? (
                    <span className="shrink-0 rounded-full border border-amber-600/30 bg-amber-500/12 px-1.5 py-0.5 text-[10px] font-semibold leading-none text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-400">
                      {device.onlineConnections.length}×
                    </span>
                  ) : null}
                </span>
                <span className="mt-0.5 block truncate text-ui-sm text-foreground-subtle">
                  {describeDevice(device, copy, locale, nowMs, (nameCounts.get(name) ?? 0) > 1)}
                  {multiple ? ` · ${copy.connections(device.onlineConnections.length)}` : ""}
                </span>
              </WebRemoteControlDeviceRow>
              {showActions ? (
                <div className="flex shrink-0 items-center gap-0.5 pr-2">
                  {canRename ? (
                    <button
                      type="button"
                      aria-label={`${copy.rename}: ${name}`}
                      title={copy.rename}
                      onClick={() => onRequestRename(device)}
                      className="flex size-8 cursor-pointer items-center justify-center rounded-lg text-foreground-subtlest transition hover:bg-hover hover:text-foreground"
                    >
                      <PencilIcon aria-hidden="true" className="size-3.5" />
                    </button>
                  ) : null}
                  {!online && canDelete ? (
                    <button
                      type="button"
                      aria-label={`${copy.remove}: ${name}`}
                      title={copy.remove}
                      onClick={() => onRequestDelete(device)}
                      className="flex size-8 cursor-pointer items-center justify-center rounded-lg text-foreground-subtlest transition hover:bg-destructive/10 hover:text-destructive"
                    >
                      <Trash2Icon aria-hidden="true" className="size-3.5" />
                    </button>
                  ) : null}
                </div>
              ) : null}
              </div>
              {activeTerms.length > 0 && onKickTerminal ? (
                <ul className="border-t border-border/60 bg-surface/40 px-4 py-1.5">
                  {activeTerms.map((term) => (
                    <li
                      key={`${term.device_sid}:${term.terminal_sid}`}
                      className="flex items-center justify-between gap-2 py-1 text-[11.5px] text-foreground-subtle"
                    >
                      <span className="flex min-w-0 items-center gap-1.5 truncate">
                        <span
                          aria-hidden="true"
                          className={[
                            "size-1.5 shrink-0 rounded-full",
                            term.is_controller ? "bg-amber-500" : "bg-foreground-subtlest/60",
                          ].join(" ")}
                        />
                        <span className="truncate">{term.label}</span>
                      </span>
                      <button
                        type="button"
                        disabled={busyKickSid === term.terminal_sid}
                        onClick={() => onKickTerminal(term.device_sid, term.terminal_sid)}
                        className="shrink-0 cursor-pointer rounded-md px-2 py-0.5 text-[11px] font-medium text-foreground-subtlest transition hover:bg-destructive/10 hover:text-destructive disabled:opacity-50"
                      >
                        {copy.kickTerminal}
                      </button>
                    </li>
                  ))}
                </ul>
              ) : null}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function SkeletonCards() {
  return (
    <div className="pt-6" aria-hidden="true">
      <div className="mb-2 h-3.5 w-20 animate-pulse rounded bg-surface-hover" />
      <div className="overflow-hidden rounded-2xl border border-card-border bg-card">
        {[0, 1].map((idx) => (
          <div
            key={idx}
            className={["flex items-center gap-3 px-4 py-3.5", idx > 0 ? "border-t border-border" : ""].join(" ")}
          >
            <div className="size-9 shrink-0 animate-pulse rounded-xl bg-surface-hover" />
            <div className="min-w-0 flex-1 space-y-2">
              <div className="h-3.5 w-2/5 animate-pulse rounded bg-surface-hover" />
              <div className="h-3 w-3/5 animate-pulse rounded bg-surface-hover" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function AccountRow({
  account,
  copy,
  locale,
  onSwitchAccount,
}: {
  account?: WebRemoteControlDeviceListAccount;
  copy: DeviceListCopy;
  locale: WebRemoteControlScreenLocale;
  onSwitchAccount(): void;
}) {
  const providerLabel = isVibePrxWebHost()
    ? "VibePRX"
    : account
      ? PROVIDER_LABELS[account.provider]
      : "PRX";
  const switchButton = (label: string) => (
    <WebRemoteControlSwitchAccountDialog locale={locale} onConfirm={onSwitchAccount}>
      <Button
        type="button"
        variant="ghost"
        className="-my-2 h-9 shrink-0 rounded-lg px-2 font-medium focus-visible:bg-hover"
      >
        {label}
      </Button>
    </WebRemoteControlSwitchAccountDialog>
  );
  if (!account) {
    return (
      <div className="-ml-2 mt-1 flex items-center">{switchButton(copy.switchAccountFallback)}</div>
    );
  }
  return (
    <div className="mt-1.5 flex min-w-0 items-center gap-2 text-ui-sm text-foreground-subtle">
      {account.avatarUrl ? (
        <img
          src={account.avatarUrl}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="size-5 shrink-0 rounded-full object-cover ring-1 ring-border"
        />
      ) : (
        <span
          aria-hidden="true"
          className="flex size-5 shrink-0 items-center justify-center rounded-full bg-surface-hover text-ui-xs font-semibold text-foreground"
        >
          {Array.from(account.displayName.trim())[0]?.toUpperCase() ?? "?"}
        </span>
      )}
      <span className="min-w-0 truncate">
        {account.displayName} · {providerLabel}
      </span>
      {switchButton(copy.switchAccount)}
    </div>
  );
}

export function WebRemoteControlDeviceListPage({
  view,
  locale,
  onSelect,
  onRefresh,
  onSwitchAccount,
  onRenameDevice,
  onDeleteDevice,
  onPruneOffline,
  onKickTerminal,
  now = () => Date.now(),
}: WebRemoteControlDeviceListPageProps) {
  const copy = copyByLocale[locale];
  const isVibe = isVibePrxWebHost();
  const [sheetDeviceMid, setSheetDeviceMid] = useState<string | null>(null);
  const [renameTarget, setRenameTarget] = useState<WebRemoteControlDeviceGroup | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<WebRemoteControlDeviceGroup | null>(null);
  const [busyAction, setBusyAction] = useState(false);
  const [busyKickSid, setBusyKickSid] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [netOnline, setNetOnline] = useState(
    () => (typeof navigator === "undefined" ? true : navigator.onLine),
  );
  const [themePref, setThemePref] = useState<ThemeCyclePref>(() => readInitialThemePref());
  const [deferredInstall, setDeferredInstall] = useState<BeforeInstallPromptEvent | null>(null);
  const [installDismissed, setInstallDismissed] = useState(() => {
    try {
      return localStorage.getItem(INSTALL_DISMISSED_KEY) === "1";
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const onOnline = () => {
      setNetOnline(true);
      onRefresh();
    };
    const onOffline = () => setNetOnline(false);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, [onRefresh]);

  useEffect(() => {
    const onPrompt = (event: Event) => {
      event.preventDefault();
      setDeferredInstall(event as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);

  useEffect(() => {
    if (themePref !== "system" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const sync = () => applyWebRemoteTheme("system");
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, [themePref]);

  useEffect(() => {
    const modalOpen = Boolean(sheetDeviceMid || renameTarget || deleteTarget);
    if (!netOnline || modalOpen) return;
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") onRefresh();
    }, AUTO_POLL_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [netOnline, sheetDeviceMid, renameTarget, deleteTarget, onRefresh]);

  const cycleTheme = () => {
    const next: ThemeCyclePref =
      themePref === "system" ? "light" : themePref === "light" ? "dark" : "system";
    setThemePref(next);
    applyWebRemoteTheme(next);
  };

  const dismissInstall = () => {
    setInstallDismissed(true);
    try {
      localStorage.setItem(INSTALL_DISMISSED_KEY, "1");
    } catch {}
  };

  const triggerInstall = async () => {
    if (!deferredInstall) return;
    await deferredInstall.prompt().catch(() => {});
    const choice = await deferredInstall.userChoice.catch(() => ({ outcome: "dismissed" as const }));
    if (choice.outcome === "accepted") {
      setDeferredInstall(null);
      dismissInstall();
    }
  };

  const submitRename = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!renameTarget || !onRenameDevice) return;
    const sids = groupSids(renameTarget);
    if (sids.length === 0) return;
    setBusyAction(true);
    setActionError(null);
    const ok = await onRenameDevice(sids, renameValue.trim());
    setBusyAction(false);
    if (ok) {
      setRenameTarget(null);
      onRefresh();
    } else {
      setActionError(copy.actionFailed);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget || !onDeleteDevice) return;
    const sids = groupSids(deleteTarget);
    if (sids.length === 0) return;
    setBusyAction(true);
    setActionError(null);
    const ok = await onDeleteDevice(sids);
    setBusyAction(false);
    if (ok) {
      setDeleteTarget(null);
      onRefresh();
    } else {
      setActionError(copy.actionFailed);
    }
  };

  const handlePruneOffline = async () => {
    if (!onPruneOffline || busyAction) return;
    setBusyAction(true);
    setActionError(null);
    const count = await onPruneOffline();
    setBusyAction(false);
    if (count !== null) onRefresh();
    else setActionError(copy.actionFailed);
  };

  const handleKickTerminal = async (deviceSid: string, terminalSid: string) => {
    if (!onKickTerminal || busyKickSid) return;
    setBusyKickSid(terminalSid);
    setActionError(null);
    const ok = await onKickTerminal(deviceSid, terminalSid);
    setBusyKickSid(null);
    if (ok) onRefresh();
    else setActionError(copy.actionFailed);
  };

  const nowMs = now();
  const selectable = !view.loading && !view.error;
  const onlineDevices = view.devices.filter((device) => device.onlineConnections.length > 0);
  const offlineDevices = view.devices.filter((device) => device.onlineConnections.length === 0);
  const sheetDevice = onlineDevices.find((device) => device.deviceMid === sheetDeviceMid);
  const showInstallBanner = !installDismissed && !isStandaloneMode() && (Boolean(deferredInstall) || isIosSafari());

  const openDevice = (device: WebRemoteControlDeviceGroup) => {
    const [only, ...others] = device.onlineConnections;
    if (!only) return;
    if (others.length === 0) onSelect(only.device_sid);
    else setSheetDeviceMid(device.deviceMid);
  };

  return (
    <main className="relative h-dvh overflow-y-auto bg-background text-foreground">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-56 bg-[radial-gradient(ellipse_at_50%_0%,rgba(212,168,83,0.10),transparent_70%)]"
      />
      <div className="relative mx-auto flex min-h-full w-full max-w-md flex-col px-4 pb-[calc(env(safe-area-inset-bottom)+28px)] pt-[calc(env(safe-area-inset-top)+12px)]">
        <div className="flex h-10 items-center justify-between gap-2">
          <WebRemoteControlBrand showRemoteBadge />
          <div className="flex items-center gap-0.5">
            <Button
              type="button"
              variant="ghost"
              aria-label={copy.themeLabel[themePref]}
              title={copy.themeLabel[themePref]}
              onClick={cycleTheme}
              className="size-9 rounded-lg text-foreground-subtle focus-visible:bg-hover"
            >
              {themePref === "system" ? (
                <MonitorIcon className="size-[17px]" />
              ) : themePref === "light" ? (
                <SunIcon className="size-[17px]" />
              ) : (
                <MoonIcon className="size-[17px]" />
              )}
            </Button>
            <Button
              type="button"
              variant="ghost"
              aria-label={copy.refresh}
              title={copy.refresh}
              disabled={view.loading}
              onClick={onRefresh}
              className="-mr-2 size-9 rounded-lg text-foreground-subtle focus-visible:bg-hover"
            >
              <RefreshCwIcon
                className={["size-[17px]", view.loading ? "animate-spin" : ""].join(" ")}
              />
            </Button>
          </div>
        </div>

        <div className="mt-3">
          <h1 className="text-ui-xl font-semibold tracking-tight">{copy.title}</h1>
          <AccountRow
            account={view.account}
            copy={copy}
            locale={locale}
            onSwitchAccount={onSwitchAccount}
          />
        </div>

        {!netOnline ? (
          <div
            role="status"
            className="mt-4 flex items-center gap-2 rounded-xl border border-amber-600/35 bg-amber-500/12 px-3 py-2 text-ui-xs text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300"
          >
            <WifiOffIcon aria-hidden="true" className="size-4 shrink-0" />
            <span>{copy.networkOffline}</span>
          </div>
        ) : null}

        {showInstallBanner ? (
          <div className="mt-4 flex items-center gap-3 rounded-2xl border border-amber-600/25 bg-card px-3.5 py-3 shadow-xs dark:border-amber-500/25">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-700 dark:text-amber-400">
              <DownloadIcon aria-hidden="true" className="size-4" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-ui-xs font-semibold text-foreground">{copy.installTitle}</p>
              <p className="mt-0.5 text-[11px] leading-4 text-foreground-subtle">
                {deferredInstall ? copy.installDesc : copy.iosInstallDesc}
              </p>
            </div>
            {deferredInstall ? (
              <Button
                type="button"
                size="sm"
                className="h-8 shrink-0 rounded-lg px-3 text-ui-xs"
                onClick={() => void triggerInstall()}
              >
                {copy.installCta}
              </Button>
            ) : null}
            <button
              type="button"
              aria-label={copy.dismiss}
              onClick={dismissInstall}
              className="flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-foreground-subtlest hover:bg-hover hover:text-foreground"
            >
              <XIcon aria-hidden="true" className="size-3.5" />
            </button>
          </div>
        ) : null}

        {view.error ? (
          <p role="alert" className="mt-5 px-1 text-ui-sm text-destructive">
            {copy.error}
          </p>
        ) : null}
        {actionError ? (
          <p role="alert" className="mt-3 px-1 text-ui-xs text-destructive">
            {actionError}
          </p>
        ) : null}

        <div className="flex-1" aria-busy={view.loading}>
          {view.devices.length > 0 ? (
            <>
              <DeviceSection
                label={copy.online}
                devices={onlineDevices}
                copy={copy}
                locale={locale}
                nowMs={nowMs}
                selectable={selectable}
                canRename={Boolean(onRenameDevice)}
                canDelete={false}
                onOpen={openDevice}
                onRequestRename={(dev) => {
                  setActionError(null);
                  setRenameTarget(dev);
                  setRenameValue(dev.name || "");
                }}
                onRequestDelete={(dev) => {
                  setActionError(null);
                  setDeleteTarget(dev);
                }}
                onKickTerminal={onKickTerminal ? (dSid, tSid) => void handleKickTerminal(dSid, tSid) : undefined}
                busyKickSid={busyKickSid}
              />
              <DeviceSection
                label={copy.offline}
                devices={offlineDevices}
                copy={copy}
                locale={locale}
                nowMs={nowMs}
                selectable={selectable}
                canRename={Boolean(onRenameDevice)}
                canDelete={Boolean(onDeleteDevice)}
                headerAction={
                  onPruneOffline && offlineDevices.length > 0 ? (
                    <button
                      type="button"
                      disabled={busyAction}
                      onClick={() => void handlePruneOffline()}
                      className="cursor-pointer rounded-md px-2 py-0.5 text-[11px] font-medium text-foreground-subtlest transition hover:bg-hover hover:text-foreground disabled:opacity-50"
                    >
                      {busyAction ? copy.clearing : copy.clearOffline}
                    </button>
                  ) : undefined
                }
                onOpen={openDevice}
                onRequestRename={(dev) => {
                  setActionError(null);
                  setRenameTarget(dev);
                  setRenameValue(dev.name || "");
                }}
                onRequestDelete={(dev) => {
                  setActionError(null);
                  setDeleteTarget(dev);
                }}
              />
              <p className="px-1 pt-3 text-ui-sm leading-5 text-foreground-subtlest">
                {copy.notFound}
              </p>
            </>
          ) : view.loading ? (
            <SkeletonCards />
          ) : !view.error ? (
            <div className="mt-14 flex flex-col items-center px-6 text-center">
              <span className="flex size-14 items-center justify-center rounded-2xl border border-amber-600/25 bg-surface text-amber-700 dark:border-amber-500/20 dark:text-amber-400">
                <LaptopIcon aria-hidden="true" className="size-7" />
              </span>
              <p className="mt-4 text-ui-base font-semibold">{copy.emptyTitle}</p>
              <p className="mt-1.5 text-ui-sm leading-5 text-foreground-subtle">
                {copy.emptyDescription}
              </p>
              <Button
                type="button"
                variant="outline"
                size="lg"
                className="mt-5 h-10 rounded-xl px-4"
                onClick={onRefresh}
              >
                <RefreshCwIcon />
                {copy.refresh}
              </Button>
            </div>
          ) : null}
        </div>

        {isVibe ? (
          <footer className="mt-8 flex items-center justify-between border-t border-border/70 pt-4 text-[11px] text-foreground-subtlest">
            <a
              href="https://app.vibeprx.com"
              className="transition hover:text-foreground"
            >
              {copy.dashboard}
            </a>
            <a
              href="https://vibeprx.com/download"
              target="_blank"
              rel="noreferrer"
              className="transition hover:text-foreground"
            >
              {copy.downloadApp}
            </a>
          </footer>
        ) : null}
      </div>

      <WebRemoteControlConnectionSheet
        device={sheetDevice}
        locale={locale}
        disabled={!selectable}
        now={now}
        onClose={() => setSheetDeviceMid(null)}
        onSelect={(sid) => {
          setSheetDeviceMid(null);
          onSelect(sid);
        }}
      />

      <Dialog open={Boolean(renameTarget)} onOpenChange={(open) => { if (!open && !busyAction) setRenameTarget(null); }}>
        <DialogContent showCloseButton={false} className="gap-5 p-6 sm:max-w-sm">
          <DialogHeader className="gap-2">
            <DialogTitle className="text-ui-lg">{copy.renameTitle}</DialogTitle>
            <DialogDescription>{copy.renameDesc}</DialogDescription>
          </DialogHeader>
          <form onSubmit={(e) => void submitRename(e)} className="space-y-4">
            <input
              type="text"
              autoFocus
              maxLength={64}
              value={renameValue}
              onChange={(e) => setRenameValue(e.target.value)}
              placeholder={copy.renamePlaceholder}
              className="h-10 w-full rounded-lg border border-border bg-background px-3 text-ui-sm text-foreground outline-none focus:border-amber-500/60"
            />
            <div className="grid grid-cols-2 gap-3">
              <DialogClose asChild>
                <Button type="button" variant="outline" className="h-10 rounded-lg" disabled={busyAction}>
                  {copy.cancel}
                </Button>
              </DialogClose>
              <Button type="submit" className="h-10 rounded-lg" disabled={busyAction}>
                {copy.save}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(deleteTarget)} onOpenChange={(open) => { if (!open && !busyAction) setDeleteTarget(null); }}>
        <DialogContent showCloseButton={false} className="gap-5 p-6 sm:max-w-sm">
          <DialogHeader className="gap-2">
            <DialogTitle className="text-ui-lg">{copy.removeTitle}</DialogTitle>
            <DialogDescription>
              {copy.removeDesc(deleteTarget?.name || copy.unnamed)}
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-3">
            <DialogClose asChild>
              <Button type="button" variant="outline" className="h-10 rounded-lg" disabled={busyAction}>
                {copy.cancel}
              </Button>
            </DialogClose>
            <Button
              type="button"
              variant="destructive"
              className="h-10 rounded-lg"
              disabled={busyAction}
              onClick={() => void confirmDelete()}
            >
              {copy.remove}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </main>
  );
}
