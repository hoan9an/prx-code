import { useCallback, useState } from "react";
import {
  AlertTriangleIcon,
  CheckIcon,
  CopyIcon,
  ExternalLinkIcon,
  LoaderCircleIcon,
  LogInIcon,
  RefreshCwIcon,
  XIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button.js";
import { usePlatform } from "@/hooks/usePlatform.js";
import { useServices } from "@/hooks/useServices.js";
import { useZCodeIntl } from "@/i18n/IntlProvider.js";
import vibeprxLogo from "@/assets/provider-icons/model-provider-vibeprx.png";
import { useVibePrxDeviceFlow } from "@/vibeprx/deviceAuth.js";
import {
  formatQuotaUnits,
  formatResetShort,
  ratioPercent,
  useVibePrxAccount,
} from "@/vibeprx/useVibePrxAccount.js";

function barColorClass(pct: number): string {
  if (pct >= 90) return "bg-destructive";
  if (pct >= 70) return "bg-amber-500";
  return "bg-primary";
}

export function VibePrxSidebarPanel() {
  const { intl } = useZCodeIntl();
  const platform = usePlatform();
  const { providerSettingsService } = useServices();
  const acct = useVibePrxAccount();
  const device = useVibePrxDeviceFlow();
  const [copiedCode, setCopiedCode] = useState(false);

  const flowErrMsg =
    device.error === "expired"
      ? intl.formatMessage({ id: "vibeprx.device.expired" })
      : device.error === "denied"
        ? intl.formatMessage({ id: "vibeprx.device.denied" })
        : device.error === "save_failed"
          ? intl.formatMessage({ id: "vibeprx.key.saveFailed" })
          : device.error === "unreachable"
            ? intl.formatMessage({ id: "vibeprx.device.unreachable" })
            : null;

  const startDeviceLogin = useCallback(async () => {
    await device.start({
      providerSettingsService,
      openExternal: (url) => platform.openExternal(url),
      onSaveKey: (apiKey) => acct.saveApiKey(apiKey),
    });
  }, [acct, device, platform, providerSettingsService]);

  const showSignInView = !acct.connected || Boolean(acct.authError);

  if (showSignInView) {
    return (
      <div className="rounded-xl border border-border/70 bg-surface/60 p-2.5 text-ui-sm">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <img
              src={vibeprxLogo}
              alt=""
              aria-hidden="true"
              className="size-4 shrink-0 rounded object-contain"
            />
            <span className="truncate font-medium text-foreground">VibePRX</span>
          </div>
          {device.flow ? (
            <button
              type="button"
              onClick={device.cancel}
              className="rounded p-0.5 text-foreground-subtle hover:bg-surface-raised hover:text-foreground"
              aria-label={intl.formatMessage({ id: "common.cancel" })}
            >
              <XIcon className="size-3.5" />
            </button>
          ) : null}
        </div>
        {acct.authError && !device.flow ? (
          <div className="mt-1.5 flex items-start gap-1.5 rounded-lg bg-destructive/10 px-2 py-1.5 text-[11px] text-destructive">
            <AlertTriangleIcon className="mt-0.5 size-3 shrink-0" />
            <span>
              {acct.authError === "expired"
                ? intl.formatMessage({ id: "vibeprx.auth.expired" })
                : intl.formatMessage({ id: "vibeprx.auth.revoked" })}
            </span>
          </div>
        ) : null}
        {device.flow ? (
          <div className="mt-2 flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-1 rounded-lg border border-border bg-background px-2 py-1">
              <code className="font-mono text-ui-sm font-semibold tracking-wider text-foreground">
                {device.flow.userCode}
              </code>
              <button
                type="button"
                onClick={() => {
                  const code = device.flow?.userCode;
                  if (!code) return;
                  void navigator.clipboard?.writeText(code).then(() => {
                    setCopiedCode(true);
                    setTimeout(() => setCopiedCode(false), 1800);
                  });
                }}
                className="rounded p-0.5 text-foreground-subtle hover:text-foreground"
                title={intl.formatMessage({ id: "vibeprx.copy" })}
              >
                {copiedCode ? (
                  <CheckIcon className="size-3.5 text-emerald-500" />
                ) : (
                  <CopyIcon className="size-3.5" />
                )}
              </button>
            </div>
            <div className="flex items-center justify-between gap-2 text-[11px] text-foreground-subtle">
              <span className="flex items-center gap-1 truncate">
                <LoaderCircleIcon className="size-3 shrink-0 animate-spin" />
                {intl.formatMessage({ id: "vibeprx.device.waitingShort" })}
              </span>
              <button
                type="button"
                onClick={() => device.flow && platform.openExternal(device.flow.verifyUrl)}
                className="shrink-0 text-primary hover:underline"
              >
                {intl.formatMessage({ id: "vibeprx.device.reopen" })}
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-2 flex flex-col gap-1.5">
            <Button
              type="button"
              variant="default"
              size="sm"
              className="h-7 w-full gap-1.5 text-ui-sm"
              disabled={device.starting}
              onClick={() => void startDeviceLogin()}
            >
              {device.starting ? (
                <LoaderCircleIcon className="size-3.5 animate-spin" />
              ) : (
                <LogInIcon className="size-3.5" />
              )}
              {intl.formatMessage({ id: acct.authError ? "vibeprx.reSignIn" : "vibeprx.signIn" })}
            </Button>
            {flowErrMsg ? <p className="text-[11px] text-destructive">{flowErrMsg}</p> : null}
          </div>
        )}
      </div>
    );
  }

  const cs = acct.clientState;
  const limits = cs?.limits ?? null;
  const b5Used = limits?.burst5hUsed ?? 0;
  const b5Cap = cs?.unlimited ? null : (limits?.burst5hCap ?? null);
  const b5Pct = b5Cap !== null ? ratioPercent(b5Used, b5Cap) : 0;
  const b5Reset = formatResetShort(limits?.burst5hResetSec);
  const hUsed = limits?.hourlyUsed ?? 0;
  const dUsed = limits?.dailyUsed ?? 0;
  const dCap = cs?.unlimited ? null : (limits?.dailyCap ?? null);
  const dPct = dCap !== null ? ratioPercent(dUsed, dCap) : 0;
  const dReset = formatResetShort(limits?.dailyResetSec);

  const warnText =
    acct.quotaWarning === "full_5h"
      ? intl.formatMessage({ id: "vibeprx.quota.full5h" })
      : acct.quotaWarning === "full_daily"
        ? intl.formatMessage({ id: "vibeprx.quota.fullDaily" })
        : acct.quotaWarning === "near_5h"
          ? intl.formatMessage({ id: "vibeprx.quota.near5h" })
          : acct.quotaWarning === "near_daily"
            ? intl.formatMessage({ id: "vibeprx.quota.nearDaily" })
            : null;

  return (
    <div className="rounded-xl border border-border/80 bg-surface/75 p-2.5 text-[11px] shadow-xs">
      <div className="flex items-center justify-between gap-1.5">
        <div className="flex min-w-0 items-center gap-1.5">
          <img
            src={vibeprxLogo}
            alt=""
            aria-hidden="true"
            className="size-4 shrink-0 rounded object-contain"
          />
          <span className="truncate font-semibold text-foreground">VibePRX</span>
          {acct.planLabel ? (
            <span className="truncate rounded-full border border-emerald-500/30 bg-emerald-500/10 px-1.5 py-px text-[10px] font-medium text-emerald-500">
              {acct.planLabel}
            </span>
          ) : null}
        </div>
        <div className="flex shrink-0 items-center gap-0.5">
          <button
            type="button"
            disabled={acct.loading}
            onClick={() => void acct.refresh()}
            className="rounded p-1 text-foreground-subtle hover:bg-surface-raised hover:text-foreground disabled:opacity-50"
            title={intl.formatMessage({ id: "vibeprx.quota.refresh" })}
          >
            <RefreshCwIcon className={acct.loading ? "size-3 animate-spin" : "size-3"} />
          </button>
          <button
            type="button"
            onClick={() => platform.openExternal(acct.billingUrl)}
            className="rounded p-1 text-foreground-subtle hover:bg-surface-raised hover:text-foreground"
            title={intl.formatMessage({ id: "vibeprx.managePlan" })}
          >
            <ExternalLinkIcon className="size-3" />
          </button>
        </div>
      </div>
      {warnText ? (
        <button
          type="button"
          onClick={() => platform.openExternal(acct.billingUrl)}
          className="mt-1.5 flex w-full items-center gap-1 rounded-md bg-amber-500/15 px-1.5 py-1 text-left text-[10px] font-medium text-amber-600 hover:bg-amber-500/20 [.dark_&]:text-amber-400"
        >
          <AlertTriangleIcon className="size-3 shrink-0" />
          <span className="truncate">{warnText}</span>
        </button>
      ) : null}
      {acct.error && !cs ? (
        <p className="mt-1.5 text-foreground-subtle">
          {intl.formatMessage({ id: "vibeprx.quota.error" })}
        </p>
      ) : limits ? (
        <div className="mt-2.5 flex flex-col gap-2">
          <div>
            <div className="flex items-center justify-between gap-2 text-foreground-subtle">
              <span className="truncate">
                {intl.formatMessage({ id: "vibeprx.quota.window5hShort" })}
                {b5Reset ? ` · ${b5Reset}` : ""}
              </span>
              <span className="shrink-0 tabular-nums text-foreground">
                {formatQuotaUnits(b5Used)}
                <span className="text-foreground-subtle">
                  {" / "}
                  {b5Cap !== null ? formatQuotaUnits(b5Cap) : "∞"}
                </span>
                {b5Cap !== null ? (
                  <span className="ml-1 text-[10px] text-foreground-subtle">{b5Pct}%</span>
                ) : null}
              </span>
            </div>
            <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-border/60">
              <div
                className={`h-full rounded-full transition-all ${b5Cap !== null ? barColorClass(b5Pct) : "bg-emerald-500/60"}`}
                style={{ width: b5Cap !== null ? `${b5Pct}%` : b5Used > 0 ? "18%" : "0%" }}
              />
            </div>
            {hUsed > 0 ? (
              <div className="mt-0.5 text-[10px] tabular-nums text-foreground-subtle">
                {intl.formatMessage({ id: "vibeprx.quota.last1h" }, { count: formatQuotaUnits(hUsed) })}
              </div>
            ) : null}
          </div>
          <div>
            <div className="flex items-center justify-between gap-2 text-foreground-subtle">
              <span className="truncate" title={intl.formatMessage({ id: "vibeprx.quota.resetUtcHint" })}>
                {intl.formatMessage({ id: "vibeprx.quota.dailyShort" })}
                {dReset ? ` · ${dReset}` : ""}
              </span>
              <span className="shrink-0 tabular-nums text-foreground">
                {formatQuotaUnits(dUsed)}
                <span className="text-foreground-subtle">
                  {" / "}
                  {dCap !== null ? formatQuotaUnits(dCap) : "∞"}
                </span>
                {dCap !== null ? (
                  <span className="ml-1 text-[10px] text-foreground-subtle">{dPct}%</span>
                ) : null}
              </span>
            </div>
            <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-border/60">
              <div
                className={`h-full rounded-full transition-all ${dCap !== null ? barColorClass(dPct) : "bg-emerald-500/60"}`}
                style={{ width: dCap !== null ? `${dPct}%` : dUsed > 0 ? "18%" : "0%" }}
              />
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
