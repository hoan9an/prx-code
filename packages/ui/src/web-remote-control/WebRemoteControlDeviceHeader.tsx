import { SidebarNativeTooltip } from "@/ControlHintTooltip.js";
import { ChevronsUpDownIcon, LoaderCircleIcon } from "lucide-react";
import { Button } from "@/components/ui/button.js";
import { DevicePlatformIcon } from "@/components/mobile-ui/DevicePlatformIcon.js";
import { useZCodeIntl } from "@/i18n/IntlProvider.js";
import { useWebRemoteControlTerminalTransportState } from "@/webRemoteControlTerminalTransportState.js";
import type { WebRemoteControlDeviceNavigation } from "@/web-remote-control/contract.js";

/** Bordered paired-computer switcher card with live relay connection indicator. */
export function WebRemoteControlDeviceHeader({
  navigation,
}: {
  navigation: WebRemoteControlDeviceNavigation;
}) {
  const { intl } = useZCodeIntl();
  const transportState = useWebRemoteControlTerminalTransportState();
  const deviceName =
    navigation.deviceName?.trim() || intl.formatMessage({ id: "webRemoteControl.unnamedDevice" });
  const switchLabel = intl.formatMessage({ id: "webRemoteControl.switchDevice" });

  const isPaired = transportState === "paired";
  const isReconnecting =
    transportState === "connecting" ||
    transportState === "authenticating" ||
    transportState === "reconnecting" ||
    transportState === "waiting";
  const isError = transportState === "error" || transportState === "kicked";

  return (
    <SidebarNativeTooltip>
      <Button
        type="button"
        variant="ghost"
        size="lg"
        aria-label={switchLabel}
        title={switchLabel}
        className="mb-1 h-10 w-full justify-start gap-2.5 overflow-visible rounded-xl border border-border/75 bg-surface/65 px-2.5 transition hover:border-amber-500/40 hover:bg-surface-hover"
        onClick={navigation.chooseOtherDevice}
      >
        <span className="relative flex size-6 shrink-0 items-center justify-center overflow-visible rounded-lg border border-border/60 bg-background/90 text-foreground">
          <DevicePlatformIcon platform={navigation.devicePlatform} className="size-3.5" />
          {isReconnecting ? (
            <LoaderCircleIcon
              aria-hidden="true"
              className="absolute -bottom-1 -right-1 z-10 size-3 animate-spin rounded-full bg-background text-amber-400"
            />
          ) : (
            <span
              aria-hidden="true"
              className={[
                "absolute -bottom-0.5 -right-0.5 z-10 size-2 rounded-full ring-2 ring-sidebar",
                isPaired
                  ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.85)]"
                  : isError
                    ? "bg-destructive"
                    : "bg-foreground-subtlest",
              ].join(" ")}
            />
          )}
        </span>
        <span className="min-w-0 flex-1 truncate text-left text-ui-sm font-semibold text-foreground">
          {deviceName}
        </span>
        <ChevronsUpDownIcon className="size-3.5 shrink-0 text-foreground-subtle" />
      </Button>
    </SidebarNativeTooltip>
  );
}
