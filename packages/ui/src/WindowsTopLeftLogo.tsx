import { cn } from "@/components/lib/utils.js";
import { PrxCodeBrandLockup } from "@/root/RootStartupLoading.js";

export function WindowsTopLeftLogo({
  className,
  imageClassName,
}: {
  className?: string;
  imageClassName?: string;
}) {
  return (
    <div
      className={cn(
        "absolute left-1 top-1 mt-px ml-px z-20 flex h-12 items-center px-3 [app-region:drag]",
        className,
      )}
    >
      <span
        role="img"
        aria-label="PRX Code"
        data-testid="settings-logo"
        className={cn("pointer-events-none flex items-center select-none", imageClassName)}
      >
        <PrxCodeBrandLockup size="titlebar" />
      </span>
    </div>
  );
}
