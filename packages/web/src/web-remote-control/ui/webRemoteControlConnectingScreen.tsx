import { LoaderCircle } from "lucide-react";
import { Button } from "@zcode/ui/button";
import { DevicePlatformIcon } from "@zcode/ui/device-platform-icon";
import { WebRemoteControlBrand } from "#src/web-remote-control/ui/webRemoteControlBrand.js";
import type { WebRemoteControlScreenLocale } from "#src/web-remote-control/domain/webRemoteControlScreenCopy.js";
import type { WebRemoteControlTerminalTransportState } from "#src/web-remote-control/contract.js";

export interface WebRemoteControlConnectingDevice {
  name?: string;
  platform?: string;
}

const copyByLocale = {
  "zh-CN": {
    connectingTo: (name: string) => `正在连接 ${name}`,
    connectingFallback: "正在连接电脑",
    steps: ["连接中转服务", "设备鉴权", "等待桌面端配对", "同步工作区"],
    stages: {
      connecting: "正在连接中转服务…",
      authenticating: "正在认证设备…",
      waiting: "等待桌面端确认配对…",
      paired: "已配对，正在加载工作区…",
      reconnecting: "连接中断，正在重连…",
      suspended: "页面在后台，等待恢复…",
      other: "正在准备远程控制…",
    },
    reconnectingDescription: "网络或休眠恢复后会自动重连，请稍候。",
    suspendedDescription: "回到前台后会自动恢复连接。",
    chooseOther: "选择其他设备",
  },
  "en-US": {
    connectingTo: (name: string) => `Connecting to ${name}`,
    connectingFallback: "Connecting to your computer",
    steps: [
      "Connect to relay service",
      "Authenticate device",
      "Wait for desktop pairing",
      "Sync workspace",
    ],
    stages: {
      connecting: "Connecting relay service…",
      authenticating: "Authenticating device…",
      waiting: "Waiting for desktop pairing…",
      paired: "Paired. Loading workspace…",
      reconnecting: "Connection interrupted, reconnecting…",
      suspended: "Page is in background, waiting to recover…",
      other: "Preparing remote control…",
    },
    reconnectingDescription: "Auto-reconnecting after network or wake-up changes.",
    suspendedDescription: "Connection will recover automatically when back in foreground.",
    chooseOther: "Choose another device",
  },
  "vi-VN": {
    connectingTo: (name: string) => `Đang kết nối ${name}`,
    connectingFallback: "Đang kết nối máy tính",
    steps: [
      "Kết nối relay",
      "Xác thực thiết bị",
      "Chờ máy tính ghép nối",
      "Đồng bộ workspace",
    ],
    stages: {
      connecting: "Đang kết nối máy chủ relay…",
      authenticating: "Đang xác thực thiết bị…",
      waiting: "Đang chờ máy tính xác nhận ghép nối…",
      paired: "Đã ghép nối. Đang tải workspace…",
      reconnecting: "Mất kết nối, đang tự động nối lại…",
      suspended: "Trang đang chạy nền, chờ khôi phục…",
      other: "Đang chuẩn bị điều khiển từ xa…",
    },
    reconnectingDescription: "Tự động kết nối lại ngay khi mạng ổn định.",
    suspendedDescription: "Sẽ tự khôi phục khi quay lại màn hình chính.",
    chooseOther: "Chọn thiết bị khác",
  },
};

const STEP_INDEX: Partial<Record<WebRemoteControlTerminalTransportState, number>> = {
  idle: 0,
  connecting: 0,
  authenticating: 1,
  waiting: 2,
  paired: 3,
};

function resolveStage(
  state: WebRemoteControlTerminalTransportState,
  copy: (typeof copyByLocale)["en-US"],
): { label: string; description?: string } {
  switch (state) {
    case "connecting":
    case "authenticating":
    case "waiting":
    case "paired":
      return { label: copy.stages[state] };
    case "reconnecting":
      return { label: copy.stages.reconnecting, description: copy.reconnectingDescription };
    case "suspended":
      return { label: copy.stages.suspended, description: copy.suspendedDescription };
    default:
      return { label: copy.stages.other };
  }
}

export function WebRemoteControlLoadingScreen({
  state,
  locale,
  device,
  onChooseOtherDevice,
}: {
  state: WebRemoteControlTerminalTransportState;
  locale: WebRemoteControlScreenLocale;
  device?: WebRemoteControlConnectingDevice;
  onChooseOtherDevice?: () => void;
}) {
  const copy = copyByLocale[locale];
  const stage = resolveStage(state, copy);
  const stepIndex = STEP_INDEX[state];
  const name = device?.name?.trim();
  const canEscape = Boolean(onChooseOtherDevice);

  return (
    <div className="flex h-dvh min-h-dvh w-screen flex-col bg-background px-4 pb-[calc(env(safe-area-inset-bottom)+16px)] pt-[calc(env(safe-area-inset-top)+12px)] text-foreground">
      <div className="mx-auto flex h-10 w-full max-w-md items-center">
        <WebRemoteControlBrand showRemoteBadge />
      </div>
      <div
        role="status"
        aria-live="polite"
        aria-busy="true"
        className="flex flex-1 flex-col items-center justify-center pb-16 text-center"
      >
        <span className="flex size-16 items-center justify-center rounded-2xl border border-amber-500/25 bg-card shadow-[0_0_32px_-12px_rgba(212,168,83,0.45)]">
          <DevicePlatformIcon platform={device?.platform} className="size-7 text-foreground" />
        </span>
        <h1 className="mt-5 max-w-full truncate text-ui-lg font-semibold">
          {name ? copy.connectingTo(name) : copy.connectingFallback}
        </h1>
        <p className="mt-2 flex items-center gap-2 text-ui-sm text-foreground-subtle">
          <LoaderCircle aria-hidden="true" className="size-3.5 shrink-0 animate-spin text-amber-700 dark:text-amber-400" />
          {stage.label}
        </p>
        {stage.description ? (
          <p className="mt-1.5 max-w-xs text-ui-sm text-foreground-subtlest">{stage.description}</p>
        ) : null}
        <ol className="mt-5 flex gap-1.5" aria-label={copy.steps.join(" → ")}>
          {copy.steps.map((step, index) => (
            <li
              key={step}
              aria-current={index === stepIndex ? "step" : undefined}
              data-step-state={
                stepIndex === undefined
                  ? "idle"
                  : index < stepIndex
                    ? "done"
                    : index === stepIndex
                      ? "active"
                      : "pending"
              }
              className={[
                "h-1.5 w-9 rounded-full transition-colors",
                stepIndex === undefined || index > stepIndex
                  ? "bg-foreground-subtlest/35"
                  : index === stepIndex
                    ? "animate-pulse bg-amber-400/80"
                    : "bg-amber-400",
              ].join(" ")}
            >
              <span className="sr-only">{step}</span>
            </li>
          ))}
        </ol>
        {canEscape ? (
          <Button
            type="button"
            variant="ghost"
            className="mt-6 h-9 rounded-xl px-4 text-ui-xs text-foreground-subtle hover:text-foreground"
            onClick={onChooseOtherDevice}
          >
            {copy.chooseOther}
          </Button>
        ) : null}
      </div>
    </div>
  );
}
