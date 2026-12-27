import { ZCodeAppLogo } from "@zcode/ui/app-logo";

export function WebRemoteControlBrand({
  className,
  showRemoteBadge = false,
}: {
  className?: string;
  showRemoteBadge?: boolean;
}) {
  return (
    <span className={["inline-flex items-center gap-2", className].filter(Boolean).join(" ")}>
      <ZCodeAppLogo className="size-5" />
      <span className="text-ui-xs font-semibold tracking-tight">PRX Code</span>
      {showRemoteBadge ? (
        <span className="rounded-full border border-amber-600/35 bg-amber-500/12 px-1.5 py-0.5 text-[10px] font-semibold uppercase leading-none tracking-wide text-amber-700 dark:border-amber-500/35 dark:bg-amber-500/10 dark:text-amber-400">
          Remote
        </span>
      ) : null}
    </span>
  );
}
