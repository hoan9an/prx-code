import { cn } from "@/components/lib/utils.js";
import vibeprxLogo from "@/assets/provider-icons/model-provider-vibeprx.png";

export function ZCodeAboutLogo({ className }: { className?: string }) {
  return (
    <img
      src={vibeprxLogo}
      alt="PRX Code"
      className={cn("shrink-0 object-contain", className)}
    />
  );
}

export function ZCodeWordmarkLogo({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-2 font-semibold tracking-tight text-current",
        className,
      )}
    >
      <img src={vibeprxLogo} alt="" aria-hidden="true" className="h-[1em] w-[1em] object-contain" />
      <span>PRX Code</span>
    </span>
  );
}
