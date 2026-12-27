import { useState } from "react";
import { CheckIcon, CopyIcon } from "lucide-react";
import { Button } from "@zcode/ui/button";
import type { WebRemoteControlFailure } from "@zcode/shared";
import { WebRemoteControlBrand } from "#src/web-remote-control/ui/webRemoteControlBrand.js";
import { WebRemoteControlSwitchAccountDialog } from "#src/web-remote-control/ui/webRemoteControlSwitchAccountDialog.js";

import {
  resolveWebRemoteControlScreenCopy,
  type WebRemoteControlScreenLocale,
  type WebRemoteControlScreenCopy,
} from "#src/web-remote-control/domain/webRemoteControlScreenCopy.js";
export {
  resolveWebRemoteControlScreenCopy,
  resolveWebRemoteControlScreenLocale,
} from "#src/web-remote-control/domain/webRemoteControlScreenCopy.js";

const COPY_LABELS: Record<WebRemoteControlScreenLocale, { copy: string; copied: string }> = {
  "en-US": { copy: "Copy", copied: "Copied" },
  "vi-VN": { copy: "Sao chép", copied: "Đã sao chép" },
  "zh-CN": { copy: "复制", copied: "已复制" },
};

function resolveToneClassName(tone: WebRemoteControlScreenCopy["tone"]): {
  badge: string;
  icon: string;
} {
  switch (tone) {
    case "danger":
      return {
        badge: "border-destructive/30 bg-destructive/10 text-destructive",
        icon: "border-destructive/30 bg-destructive/10 text-destructive",
      };
    case "warning":
      return {
        badge: "border-warning/30 bg-warning/10 text-foreground",
        icon: "border-warning/30 bg-warning/10 text-warning",
      };
    default:
      return {
        badge: "border-border bg-surface text-foreground-subtle",
        icon: "border-border bg-surface text-foreground-subtle",
      };
  }
}

interface WebRemoteControlFailureScreenProps {
  failure: WebRemoteControlFailure;
  locale: WebRemoteControlScreenLocale;
  onReload(): void;
  primaryActionLabel?: string;
  secondaryAction?: { label: string; onClick(): void };
}

export function WebRemoteControlFailureScreen({
  failure,
  locale,
  onReload,
  primaryActionLabel,
  secondaryAction,
}: WebRemoteControlFailureScreenProps) {
  const copy = resolveWebRemoteControlScreenCopy(failure, locale);
  const copyLabels = COPY_LABELS[locale];
  const toneClassName = resolveToneClassName(copy.tone);
  const [copied, setCopied] = useState(false);

  const handleCopyDetail = () => {
    const text = `[PRX Remote] reason=${failure.reason}${failure.message ? ` message=${failure.message}` : ""}`;
    void navigator.clipboard?.writeText(text).then(() => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }).catch(() => {});
  };

  return (
    <div
      className="flex min-h-dvh flex-col bg-background px-4 pb-[calc(env(safe-area-inset-bottom)+24px)] pt-[calc(env(safe-area-inset-top)+12px)] text-foreground"
    >
      <div className="mx-auto flex h-10 w-full max-w-md items-center">
        <WebRemoteControlBrand showRemoteBadge />
      </div>
      <div className="flex flex-1 items-center justify-center py-6">
        <main className="w-full max-w-md rounded-2xl border border-card-border bg-card p-5 shadow-sm">
          <div className="flex items-start gap-3">
            <div
              className={`flex size-10 shrink-0 items-center justify-center rounded-xl border text-ui-lg font-semibold ${toneClassName.icon}`}
              aria-hidden="true"
            >
              !
            </div>
            <div className="min-w-0 flex-1">
              <div
                className={`mb-2 inline-flex max-w-full items-center rounded-full border px-2 py-0.5 text-ui-xs font-medium ${toneClassName.badge}`}
              >
                <span className="min-w-0 truncate">{copy.badge}</span>
              </div>
              <h1 className="text-ui-lg font-semibold text-foreground">{copy.title}</h1>
              <p className="mt-1.5 text-ui-xs leading-6 text-foreground-subtle">{copy.description}</p>
            </div>
          </div>

          <section className="mt-5 border-t border-border pt-4">
            <h2 className="text-ui-xs font-medium text-foreground">{copy.nextStepsTitle}</h2>
            <ol className="mt-2 space-y-2 text-ui-xs leading-6 text-foreground-subtle">
              {copy.nextSteps.map((step, index) => (
                <li key={step} className="flex gap-2">
                  <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-surface text-ui-xs text-foreground-subtle">
                    {index + 1}
                  </span>
                  <span className="min-w-0">{step}</span>
                </li>
              ))}
            </ol>
          </section>

          {failure.message ? (
            <section className="mt-4 rounded-xl border border-border bg-surface px-3 py-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="text-ui-xs font-medium text-foreground">{copy.detailLabel}</div>
                <button
                  type="button"
                  onClick={handleCopyDetail}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] text-foreground-subtle transition hover:bg-hover hover:text-foreground"
                >
                  {copied ? (
                    <CheckIcon aria-hidden="true" className="size-3 text-success" />
                  ) : (
                    <CopyIcon aria-hidden="true" className="size-3" />
                  )}
                  <span>{copied ? copyLabels.copied : copyLabels.copy}</span>
                </button>
              </div>
              <div className="mt-1 break-words font-mono text-ui-xs leading-5 text-foreground-subtle">
                {failure.message}
              </div>
            </section>
          ) : null}

          {failure.reason === "device-not-owned" ? (
            <WebRemoteControlSwitchAccountDialog locale={locale} onConfirm={onReload}>
              <Button type="button" className="mt-5 h-10 w-full rounded-xl">
                {primaryActionLabel ?? copy.action}
              </Button>
            </WebRemoteControlSwitchAccountDialog>
          ) : (
            <Button type="button" className="mt-5 h-10 w-full rounded-xl" onClick={onReload}>
              {primaryActionLabel ?? copy.action}
            </Button>
          )}
          {secondaryAction ? (
            <Button
              type="button"
              variant="ghost"
              className="mt-2 h-10 w-full rounded-xl"
              onClick={secondaryAction.onClick}
            >
              {secondaryAction.label}
            </Button>
          ) : null}
        </main>
      </div>
    </div>
  );
}
