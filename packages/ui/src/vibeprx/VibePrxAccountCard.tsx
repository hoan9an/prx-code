import { useCallback, useState } from "react";
import {
  AlertTriangleIcon,
  CheckIcon,
  CopyIcon,
  ExternalLinkIcon,
  LifeBuoyIcon,
  LoaderCircleIcon,
  LogInIcon,
  LogOutIcon,
  RefreshCwIcon,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar.js";
import { Button } from "@/components/ui/button.js";
import { Input } from "@/components/ui/input.js";
import { toast } from "@/components/ui/toast.js";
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

function formatCtx(tokens: number | undefined): string {
  if (!tokens || tokens <= 0) return "—";
  if (tokens >= 1_000_000) return `${Math.round(tokens / 100_000) / 10}M`;
  return `${Math.round(tokens / 1000)}K`;
}

export function VibePrxAccountCard() {
  const { intl } = useZCodeIntl();
  const platform = usePlatform();
  const { providerSettingsService } = useServices();
  const acct = useVibePrxAccount();
  const device = useVibePrxDeviceFlow();

  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedId, setCopiedId] = useState(false);
  const [showKeyInput, setShowKeyInput] = useState(false);
  const [manualKey, setManualKey] = useState("");
  const [manualError, setManualError] = useState<string | null>(null);
  const [savingManual, setSavingManual] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const flowErrMsg =
    manualError ??
    (device.error === "expired"
      ? intl.formatMessage({ id: "vibeprx.device.expired" })
      : device.error === "denied"
        ? intl.formatMessage({ id: "vibeprx.device.denied" })
        : device.error === "save_failed"
          ? intl.formatMessage({ id: "vibeprx.key.saveFailed" })
          : device.error === "unreachable"
            ? intl.formatMessage({ id: "vibeprx.device.unreachable" })
            : null);

  const handleStartSignIn = useCallback(async () => {
    setManualError(null);
    await device.start({
      providerSettingsService,
      openExternal: (url) => platform.openExternal(url),
      onSaveKey: (apiKey) => acct.saveApiKey(apiKey),
    });
  }, [acct, device, platform, providerSettingsService]);

  const handleSaveManualKey = useCallback(async () => {
    const trimmed = manualKey.trim();
    if (!trimmed) return;
    setSavingManual(true);
    setManualError(null);
    try {
      await acct.saveApiKey(trimmed);
      setManualKey("");
      setShowKeyInput(false);
    } catch {
      setManualError(intl.formatMessage({ id: "vibeprx.key.saveFailed" }));
    } finally {
      setSavingManual(false);
    }
  }, [acct, intl, manualKey]);

  const handleRefresh = useCallback(async () => {
    const ok = await acct.refresh();
    if (!ok) {
      toast(intl.formatMessage({ id: "vibeprx.quota.error" }));
    }
  }, [acct, intl]);

  const handleSignOut = useCallback(async () => {
    setSigningOut(true);
    try {
      await acct.signOut({ revokeServer: true });
    } catch {
      toast(intl.formatMessage({ id: "vibeprx.signOutFailed" }));
    } finally {
      setSigningOut(false);
    }
  }, [acct, intl]);

  if (!acct.connected || acct.authError) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-border bg-surface">
            <img src={vibeprxLogo} alt="" aria-hidden="true" className="size-7 object-contain" />
          </div>
          <div>
            <h2 className="text-ui-lg font-semibold text-foreground">VibePRX</h2>
            <p className="text-ui-sm text-foreground-subtle">
              {intl.formatMessage({ id: "vibeprx.account.subtitle" })}
            </p>
          </div>
        </div>

        {acct.authError ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-ui-sm text-destructive">
            <div className="flex items-center gap-2">
              <AlertTriangleIcon className="size-4 shrink-0" />
              <span>
                {acct.authError === "expired"
                  ? intl.formatMessage({ id: "vibeprx.auth.expired" })
                  : intl.formatMessage({ id: "vibeprx.auth.revoked" })}
              </span>
            </div>
            {acct.connected ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={signingOut}
                onClick={() => void handleSignOut()}
              >
                {intl.formatMessage({ id: "app.logout" })}
              </Button>
            ) : null}
          </div>
        ) : null}

        <div className="rounded-xl border border-border bg-surface p-5">
          {device.flow ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2 rounded-lg border border-border bg-background px-4 py-3">
                <code className="font-mono text-xl font-semibold tracking-widest text-foreground">
                  {device.flow.userCode}
                </code>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="gap-1.5"
                  onClick={() => {
                    const code = device.flow?.userCode;
                    if (!code) return;
                    void navigator.clipboard?.writeText(code).then(() => {
                      setCopiedCode(true);
                      setTimeout(() => setCopiedCode(false), 1800);
                    });
                  }}
                >
                  {copiedCode ? (
                    <CheckIcon className="size-4 text-emerald-500" />
                  ) : (
                    <CopyIcon className="size-4" />
                  )}
                  {intl.formatMessage({ id: "vibeprx.copy" })}
                </Button>
              </div>
              <div className="flex items-center gap-2 text-ui-sm text-foreground-subtle">
                <LoaderCircleIcon className="size-4 animate-spin" />
                {intl.formatMessage({ id: "vibeprx.device.waiting" })}
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => device.flow && platform.openExternal(device.flow.verifyUrl)}
                >
                  <ExternalLinkIcon className="mr-1.5 size-3.5" />
                  {intl.formatMessage({ id: "vibeprx.device.reopenBrowser" })}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    device.cancel();
                    setManualError(null);
                  }}
                >
                  {intl.formatMessage({ id: "common.cancel" })}
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-3">
                <Button
                  type="button"
                  size="default"
                  disabled={device.starting}
                  onClick={() => void handleStartSignIn()}
                  className="gap-2"
                >
                  {device.starting ? (
                    <LoaderCircleIcon className="size-4 animate-spin" />
                  ) : (
                    <LogInIcon className="size-4" />
                  )}
                  {intl.formatMessage({ id: acct.authError ? "vibeprx.reSignIn" : "vibeprx.signIn" })}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="default"
                  onClick={() => platform.openExternal(acct.billingUrl)}
                  className="gap-1.5"
                >
                  <ExternalLinkIcon className="size-3.5" />
                  {intl.formatMessage({ id: "vibeprx.viewPlans" })}
                </Button>
              </div>
              {flowErrMsg ? <p className="text-ui-sm text-destructive">{flowErrMsg}</p> : null}
              <div className="border-t border-border/70 pt-3">
                <button
                  type="button"
                  className="text-ui-sm text-foreground-subtle underline-offset-4 hover:text-foreground hover:underline"
                  onClick={() => setShowKeyInput((v) => !v)}
                >
                  {intl.formatMessage({
                    id: showKeyInput ? "vibeprx.manualKey.hide" : "vibeprx.manualKey.show",
                  })}
                </button>
                {showKeyInput ? (
                  <div className="mt-2.5 flex gap-2">
                    <Input
                      type="password"
                      value={manualKey}
                      onChange={(e) => setManualKey(e.target.value)}
                      placeholder="gw-..."
                      autoComplete="off"
                    />
                    <Button
                      type="button"
                      variant="secondary"
                      disabled={savingManual || !manualKey.trim()}
                      onClick={() => void handleSaveManualKey()}
                    >
                      {savingManual ? (
                        <LoaderCircleIcon className="size-4 animate-spin" />
                      ) : (
                        intl.formatMessage({ id: "vibeprx.manualKey.connect" })
                      )}
                    </Button>
                  </div>
                ) : null}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  const cs = acct.clientState;
  const limits = cs?.limits;
  const b5Cap = cs?.unlimited ? null : (limits?.burst5hCap ?? null);
  const dCap = cs?.unlimited ? null : (limits?.dailyCap ?? null);
  const b5Pct = limits && b5Cap !== null ? ratioPercent(limits.burst5hUsed, b5Cap) : 0;
  const b5Reset = formatResetShort(limits?.burst5hResetSec);
  const dPct = limits && dCap !== null ? ratioPercent(limits.dailyUsed, dCap) : 0;
  const dReset = formatResetShort(limits?.dailyResetSec);
  const idToCopy = cs?.key?.keyPrefix || cs?.principal || "";
  const models = cs?.models ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <Avatar className="size-11 border border-border">
            {acct.avatarUrl ? (
              <AvatarImage
                key={acct.avatarUrl}
                src={acct.avatarUrl}
                alt={cs?.accountLabel || "VibePRX"}
                referrerPolicy="no-referrer"
                className="object-cover"
              />
            ) : null}
            <AvatarFallback className="bg-[#9e6b16]/15 text-base font-semibold text-[#9e6b16] [.dark_&]:bg-[#e5b359]/15 [.dark_&]:text-[#e5b359]">
              {acct.initials}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="truncate text-ui-lg font-semibold text-foreground">
                {cs?.accountLabel || "VibePRX"}
              </h2>
              {acct.planLabel ? (
                <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-ui-xs font-medium text-emerald-500">
                  {acct.planLabel}
                </span>
              ) : null}
            </div>
            {idToCopy ? (
              <div className="mt-0.5 flex items-center gap-1.5 text-ui-sm text-foreground-subtle">
                <code className="truncate font-mono text-ui-xs">{idToCopy}</code>
                <button
                  type="button"
                  className="rounded p-0.5 hover:bg-surface hover:text-foreground"
                  aria-label={intl.formatMessage({ id: "vibeprx.copy" })}
                  onClick={() => {
                    void navigator.clipboard?.writeText(idToCopy).then(() => {
                      setCopiedId(true);
                      setTimeout(() => setCopiedId(false), 1800);
                    });
                  }}
                >
                  {copiedId ? (
                    <CheckIcon className="size-3.5 text-emerald-500" />
                  ) : (
                    <CopyIcon className="size-3.5" />
                  )}
                </button>
              </div>
            ) : null}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={acct.loading}
            onClick={() => void handleRefresh()}
            className="gap-1.5"
          >
            <RefreshCwIcon className={acct.loading ? "size-3.5 animate-spin" : "size-3.5"} />
            {intl.formatMessage({ id: "vibeprx.refresh" })}
          </Button>
          <Button
            type="button"
            variant="default"
            size="sm"
            onClick={() => platform.openExternal(acct.billingUrl)}
            className="gap-1.5"
          >
            <ExternalLinkIcon className="size-3.5" />
            {intl.formatMessage({ id: "vibeprx.managePlan" })}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => platform.openExternal(acct.supportUrl)}
            className="gap-1.5"
          >
            <LifeBuoyIcon className="size-3.5" />
            {intl.formatMessage({ id: "vibeprx.support" })}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={signingOut}
            onClick={() => void handleSignOut()}
            className="gap-1.5 text-destructive hover:text-destructive"
          >
            <LogOutIcon className="size-3.5" />
            {intl.formatMessage({ id: "app.logout" })}
          </Button>
        </div>
      </div>

      {acct.error ? (
        <div className="rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-ui-sm text-destructive">
          {intl.formatMessage({ id: "vibeprx.account.loadFailed" })} ({acct.error})
        </div>
      ) : null}

      {limits ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-border bg-surface p-4">
            <div className="flex items-center justify-between text-ui-sm text-foreground-subtle">
              <span>{intl.formatMessage({ id: "vibeprx.quota.window5h" })}</span>
              {b5Reset ? <span className="tabular-nums">{b5Reset}</span> : null}
            </div>
            <div className="mt-1.5 text-ui-lg font-semibold tabular-nums text-foreground">
              {formatQuotaUnits(limits.burst5hUsed)}
              <span className="text-ui-base font-normal text-foreground-subtle">
                {" / "}
                {b5Cap !== null ? formatQuotaUnits(b5Cap) : "∞"}
              </span>
              {b5Cap !== null ? (
                <span className="ml-2 text-ui-sm font-normal text-foreground-subtle">{b5Pct}%</span>
              ) : null}
            </div>
            <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-border/60">
              <div
                className={`h-full rounded-full transition-all ${b5Cap !== null ? barColorClass(b5Pct) : "bg-emerald-500/60"}`}
                style={{ width: b5Cap !== null ? `${b5Pct}%` : limits.burst5hUsed > 0 ? "18%" : "0%" }}
              />
            </div>
            {limits.hourlyUsed ? (
              <div className="mt-1.5 text-ui-xs tabular-nums text-foreground-subtle">
                {intl.formatMessage(
                  { id: "vibeprx.quota.last1h" },
                  { count: formatQuotaUnits(limits.hourlyUsed) },
                )}
              </div>
            ) : null}
          </div>

          <div className="rounded-xl border border-border bg-surface p-4">
            <div className="flex items-center justify-between text-ui-sm text-foreground-subtle">
              <span>{intl.formatMessage({ id: "vibeprx.quota.daily" })}</span>
              {dReset ? <span className="tabular-nums">{dReset}</span> : null}
            </div>
            <div className="mt-1.5 text-ui-lg font-semibold tabular-nums text-foreground">
              {formatQuotaUnits(limits.dailyUsed)}
              <span className="text-ui-base font-normal text-foreground-subtle">
                {" / "}
                {dCap !== null ? formatQuotaUnits(dCap) : "∞"}
              </span>
              {dCap !== null ? (
                <span className="ml-2 text-ui-sm font-normal text-foreground-subtle">{dPct}%</span>
              ) : null}
            </div>
            <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-border/60">
              <div
                className={`h-full rounded-full transition-all ${dCap !== null ? barColorClass(dPct) : "bg-emerald-500/60"}`}
                style={{ width: dCap !== null ? `${dPct}%` : limits.dailyUsed > 0 ? "18%" : "0%" }}
              />
            </div>
            <div className="mt-1.5 text-ui-xs text-foreground-subtle">
              {intl.formatMessage({ id: "vibeprx.quota.resetUtcHint" })}
            </div>
          </div>

          <div className="rounded-xl border border-border bg-surface p-4">
            <div className="text-ui-sm text-foreground-subtle">
              {intl.formatMessage({ id: "vibeprx.quota.rpm" })}
            </div>
            <div className="mt-1.5 text-ui-lg font-semibold tabular-nums text-foreground">
              {limits.rpm ?? "∞"}
              <span className="ml-1 text-ui-sm font-normal text-foreground-subtle">req/min</span>
            </div>
          </div>

          <div className="rounded-xl border border-border bg-surface p-4">
            <div className="text-ui-sm text-foreground-subtle">
              {intl.formatMessage({ id: "vibeprx.quota.concurrency" })}
            </div>
            <div className="mt-1.5 text-ui-lg font-semibold tabular-nums text-foreground">
              {limits.concurrency ?? "∞"}
              <span className="ml-1 text-ui-sm font-normal text-foreground-subtle">
                {intl.formatMessage({ id: "vibeprx.quota.slots" })}
              </span>
            </div>
          </div>
        </div>
      ) : null}

      {models.length > 0 ? (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h3 className="text-ui-base font-semibold text-foreground">
              {intl.formatMessage({ id: "vibeprx.models.title" })}
            </h3>
            <span className="text-ui-xs text-foreground-subtle">
              {models.filter((m) => m.allowed !== false).length}/{models.length}{" "}
              {intl.formatMessage({ id: "vibeprx.models.enabled" })}
            </span>
          </div>
          <div className="overflow-hidden rounded-xl border border-border">
            <div className="max-h-72 divide-y divide-border/70 overflow-y-auto">
              {models.map((m) => {
                const enabled = m.allowed !== false;
                return (
                  <div
                    key={m.id}
                    className="flex flex-wrap items-center justify-between gap-2 bg-surface px-3.5 py-2 text-ui-sm"
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <code className="truncate font-mono text-ui-sm text-foreground">{m.id}</code>
                      {typeof m.fair_use_weight === "number" ? (
                        <span className="shrink-0 rounded bg-border/60 px-1.5 py-0.5 text-[10px] font-medium tabular-nums text-foreground-subtle">
                          {m.fair_use_weight}×
                        </span>
                      ) : null}
                      {m.capabilities?.vision ? (
                        <span className="shrink-0 rounded bg-[#9e6b16]/15 px-1.5 py-0.5 text-[10px] font-medium text-[#9e6b16] [.dark_&]:bg-[#e5b359]/15 [.dark_&]:text-[#e5b359]">
                          Vision
                        </span>
                      ) : null}
                      {m.capabilities?.reasoning ? (
                        <span className="shrink-0 rounded bg-border/50 px-1.5 py-0.5 text-[10px] font-medium text-foreground-subtle">
                          Thinking
                        </span>
                      ) : null}
                    </div>
                    <div className="flex shrink-0 items-center gap-3">
                      <span className="text-ui-xs tabular-nums text-foreground-subtle">
                        {formatCtx(m.context_window)}
                        {m.max_output_tokens ? ` / ${formatCtx(m.max_output_tokens)}` : ""}
                      </span>
                      <span
                        className={
                          enabled
                            ? "rounded-full bg-emerald-500/15 px-2 py-0.5 text-[11px] font-medium text-emerald-500"
                            : "rounded-full bg-border/60 px-2 py-0.5 text-[11px] font-medium text-foreground-subtle"
                        }
                      >
                        {intl.formatMessage({
                          id: enabled ? "vibeprx.models.included" : "vibeprx.models.upgrade",
                        })}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
