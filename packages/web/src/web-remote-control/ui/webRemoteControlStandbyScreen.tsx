import { ArrowLeftIcon, MonitorIcon, SmartphoneIcon, TabletIcon, ZapIcon } from "lucide-react";
import { Button } from "@zcode/ui/button";
import { WebRemoteControlBrand } from "#src/web-remote-control/ui/webRemoteControlBrand.js";
import type {
  WebRemoteControlRemoteTerminalInfo,
  WebRemoteControlStandbyInfo,
} from "#src/web-remote-control/contracts/transport.js";
import type { WebRemoteControlScreenLocale } from "#src/web-remote-control/domain/webRemoteControlScreenCopy.js";

const copyByLocale = {
  "zh-CN": {
    occupiedTitle: "该电脑正在由其他设备控制",
    takenOverTitle: "控制权已切换到其他设备",
    availableTitle: "电脑已空闲，可以连接",
    occupiedDesc: (deviceName: string, controller: string) =>
      `「${controller}」正在控制「${deviceName}」。为避免多端操作冲突，当前窗口处于待命模式。`,
    takenOverDesc: (deviceName: string, controller: string) =>
      `「${controller}」刚刚接管了「${deviceName}」的控制权。你可以随时重新接管。`,
    availableDesc: (deviceName: string) =>
      `此前的控制端已断开，「${deviceName}」现在可以立即连接。`,
    takeover: "接管控制",
    connectNow: "立即连接",
    chooseOther: "选择其他电脑",
    connectedList: "当前连接的设备",
    controllerBadge: "控制中",
    standbyBadge: "待命中",
    unknownDevice: "另一台设备",
    startedAgo: (mins: number) => (mins < 1 ? "刚刚连接" : `已连接 ${mins} 分钟`),
  },
  "en-US": {
    occupiedTitle: "Controlled by another device",
    takenOverTitle: "Control moved to another device",
    availableTitle: "Computer is ready",
    occupiedDesc: (deviceName: string, controller: string) =>
      `"${controller}" is currently controlling "${deviceName}". This tab is in standby to prevent conflicting actions.`,
    takenOverDesc: (deviceName: string, controller: string) =>
      `"${controller}" just took over "${deviceName}". You can take control back anytime.`,
    availableDesc: (deviceName: string) =>
      `The previous remote device disconnected. "${deviceName}" is ready to connect.`,
    takeover: "Take over control",
    connectNow: "Connect now",
    chooseOther: "Choose another computer",
    connectedList: "Connected devices",
    controllerBadge: "Controlling",
    standbyBadge: "Standby",
    unknownDevice: "another device",
    startedAgo: (mins: number) => (mins < 1 ? "connected just now" : `connected ${mins}m ago`),
  },
  "vi-VN": {
    occupiedTitle: "Thiết bị khác đang điều khiển",
    takenOverTitle: "Quyền điều khiển đã chuyển sang máy khác",
    availableTitle: "Máy tính đã sẵn sàng",
    occupiedDesc: (deviceName: string, controller: string) =>
      `"${controller}" đang điều khiển "${deviceName}". Phiên này tạm chờ để tránh xung đột lệnh.`,
    takenOverDesc: (deviceName: string, controller: string) =>
      `"${controller}" vừa tiếp quản "${deviceName}". Bạn có thể lấy lại quyền điều khiển bất cứ lúc nào.`,
    availableDesc: (deviceName: string) =>
      `Thiết bị điều khiển trước đã ngắt kết nối. "${deviceName}" đã sẵn sàng để tiếp tục.`,
    takeover: "Tiếp quản điều khiển",
    connectNow: "Kết nối ngay",
    chooseOther: "Chọn máy tính khác",
    connectedList: "Các thiết bị đang kết nối",
    controllerBadge: "Đang điều khiển",
    standbyBadge: "Đang chờ",
    unknownDevice: "một thiết bị khác",
    startedAgo: (mins: number) => (mins < 1 ? "vừa kết nối" : `kết nối ${mins} phút trước`),
  },
};

function TerminalKindIcon({ kind }: { kind?: string }) {
  if (kind === "mobile") return <SmartphoneIcon aria-hidden="true" className="size-4 shrink-0" />;
  if (kind === "tablet") return <TabletIcon aria-hidden="true" className="size-4 shrink-0" />;
  return <MonitorIcon aria-hidden="true" className="size-4 shrink-0" />;
}

export function WebRemoteControlStandbyScreen({
  standby,
  deviceName,
  locale,
  onTakeover,
  onChooseOtherDevice,
}: {
  standby: WebRemoteControlStandbyInfo;
  deviceName?: string;
  locale: WebRemoteControlScreenLocale;
  onTakeover(): void;
  onChooseOtherDevice?(): void;
}) {
  const copy = copyByLocale[locale];
  const displayComputer = deviceName?.trim() || "PRX Code";
  const controllerLabel = standby.activeController?.label || copy.unknownDevice;
  const isAvailable = standby.reason === "available" || !standby.activeController;

  const title = isAvailable
    ? copy.availableTitle
    : standby.reason === "taken_over"
      ? copy.takenOverTitle
      : copy.occupiedTitle;

  const desc = isAvailable
    ? copy.availableDesc(displayComputer)
    : standby.reason === "taken_over"
      ? copy.takenOverDesc(displayComputer, controllerLabel)
      : copy.occupiedDesc(displayComputer, controllerLabel);

  const nowSec = Math.floor(Date.now() / 1000);
  const terminals: WebRemoteControlRemoteTerminalInfo[] = standby.terminals || [];

  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center bg-background px-4 py-10 text-foreground">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-56 bg-[radial-gradient(ellipse_at_50%_0%,rgba(212,168,83,0.12),transparent_70%)]"
      />
      <div className="relative w-full max-w-md rounded-2xl border border-card-border bg-card p-6 shadow-sm">
        <div className="mb-5 flex items-center justify-between gap-2">
          <WebRemoteControlBrand showRemoteBadge />
          <span
            className={[
              "rounded-full border px-2 py-0.5 text-[10px] font-semibold",
              isAvailable
                ? "border-emerald-600/30 bg-emerald-500/12 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300"
                : "border-amber-600/30 bg-amber-500/12 text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300",
            ].join(" ")}
          >
            {isAvailable ? copy.connectNow : copy.standbyBadge}
          </span>
        </div>

        <h1 className="text-ui-lg font-semibold tracking-tight">{title}</h1>
        <p className="mt-2 text-ui-sm leading-5 text-foreground-subtle">{desc}</p>

        {terminals.length > 0 ? (
          <div className="mt-5 rounded-xl border border-border bg-surface/60 p-3">
            <div className="mb-2 text-[11px] font-medium text-foreground-subtlest">
              {copy.connectedList} ({terminals.length})
            </div>
            <ul className="space-y-2">
              {terminals.map((term) => {
                const mins = term.connected_at
                  ? Math.max(0, Math.floor((nowSec - term.connected_at) / 60))
                  : 0;
                return (
                  <li
                    key={term.terminal_sid}
                    className="flex items-center justify-between gap-2 text-ui-xs"
                  >
                    <span className="flex min-w-0 items-center gap-2 text-foreground">
                      <TerminalKindIcon kind={term.kind} />
                      <span className="truncate font-medium">{term.label}</span>
                    </span>
                    <span className="flex shrink-0 items-center gap-2 text-[11px] text-foreground-subtle">
                      <span>{copy.startedAgo(mins)}</span>
                      {term.is_controller ? (
                        <span className="rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800 dark:text-amber-300">
                          {copy.controllerBadge}
                        </span>
                      ) : null}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        ) : null}

        <div className="mt-6 flex flex-col gap-2.5">
          <Button type="button" className="h-10 w-full rounded-xl font-medium" onClick={onTakeover}>
            <ZapIcon aria-hidden="true" className="size-4" />
            {isAvailable ? copy.connectNow : copy.takeover}
          </Button>
          {onChooseOtherDevice ? (
            <Button
              type="button"
              variant="outline"
              className="h-10 w-full rounded-xl"
              onClick={onChooseOtherDevice}
            >
              <ArrowLeftIcon aria-hidden="true" className="size-4" />
              {copy.chooseOther}
            </Button>
          ) : null}
        </div>
      </div>
    </main>
  );
}
