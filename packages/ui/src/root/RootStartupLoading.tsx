import type { ReactNode } from "react";
import { cn } from "@/components/lib/utils.js";
import vibeprxLogo from "@/assets/provider-icons/model-provider-vibeprx.png";

interface RootStartupLoadingProps {
  label: string;
  children?: ReactNode;
  busy?: boolean;
}

export function RootStartupLoading({ label, children, busy = true }: RootStartupLoadingProps) {
  return (
    <div
      className="flex h-full min-h-dvh flex-col items-center justify-center gap-6 bg-background text-foreground"
      role="status"
      aria-busy={busy}
      aria-label={label}
      data-testid="root-startup-loading"
    >
      <ZCodeStartupLogoBadge />
      {children}
    </div>
  );
}

/** Shared brand badge for titlebar, startup splash, and onboarding hero. */
export function ZCodeStartupLogoBadge({
  animated = true,
  size = "default",
}: {
  animated?: boolean;
  size?: "default" | "titlebar";
}) {
  return (
    <div
      data-desktop-logo-badge={size === "titlebar" ? "true" : undefined}
      className={cn(
        "relative flex shrink-0 items-center justify-center bg-[linear-gradient(180deg,#000000_0%,#151718_100%)] text-[#ffffff] before:pointer-events-none before:absolute before:inset-0 before:rounded-[inherit] before:border before:border-[rgba(255,255,255,0.1)] before:content-['']",
        size === "titlebar"
          ? "size-7 rounded-lg shadow-sm/20 before:border-white/15"
          : "size-24 rounded-3xl shadow-xl/20",
      )}
    >
      <ZCodeStartupLogo
        className={size === "titlebar" ? "size-5" : "size-14"}
        animated={animated}
      />
    </div>
  );
}

export function PrxCodeBrandLockup({
  size = "titlebar",
  className,
}: {
  size?: "default" | "titlebar";
  className?: string;
}) {
  return (
    <span className={cn("inline-flex shrink-0 items-center gap-2 select-none", className)}>
      <ZCodeStartupLogoBadge size={size} animated={false} />
      <span
        className={cn(
          "whitespace-nowrap tracking-tight leading-none",
          size === "titlebar" ? "text-[15px] font-semibold" : "text-2xl font-semibold",
        )}
      >
        <span className="font-bold text-[#9e6b16] [.dark_&]:text-[#e5b359]">PRX</span>{" "}
        <span className="text-foreground">Code</span>
      </span>
    </span>
  );
}

export function ZCodeStartupLogo({
  className,
  animated = true,
}: {
  className?: string;
  animated?: boolean;
}) {
  return (
    <img
      src={vibeprxLogo}
      alt="PRX Code"
      className={cn("shrink-0 object-contain", animated ? "animate-pulse" : "", className)}
      aria-hidden="true"
    />
  );
}
