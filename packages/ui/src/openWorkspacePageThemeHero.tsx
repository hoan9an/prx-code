import type { ReactNode } from "react";
import { cn } from "@/components/lib/utils.js";
import { useZCodeStore } from "@/store/StoreProvider.js";
import { normalizeThemePreference, resolveTheme } from "@/useTheme.js";
import type { Theme } from "@/useTheme.js";

interface ThemeHeroPalette {
  panel: string;
  meshBase: string;
  meshLight: string;
  glowPrimary: string;
  glowSecondary: string;
  heading: string;
  description: string;
}

function getThemeHeroPalette(theme: Theme): ThemeHeroPalette {
  switch (theme) {
    case "light":
      return {
        meshBase: "#eff6ff",
        meshLight: "#7dd3fc",
        panel:
          "bg-[linear-gradient(180deg,#eff6ff_0%,#dbeafe_34%,#bfdbfe_100%)] before:absolute before:inset-0 before:content-[''] before:bg-[radial-gradient(circle_at_18%_18%,rgba(255,255,255,0.9),transparent_24%),radial-gradient(circle_at_82%_16%,rgba(125,211,252,0.42),transparent_26%),radial-gradient(circle_at_68%_80%,rgba(96,165,250,0.24),transparent_28%)]",
        glowPrimary: "bg-sky-200/70 mix-blend-screen",
        glowSecondary: "bg-blue-200/70 mix-blend-multiply",
        heading: "text-slate-900",
        description: "text-slate-700/80",
      };
    case "prx-warm-parchment":
      return {
        meshBase: "#f7f2e8",
        meshLight: "#e4c995",
        panel:
          "bg-[linear-gradient(180deg,#fdfbf6_0%,#f7f2e8_48%,#efe4cf_100%)] before:absolute before:inset-0 before:content-[''] before:bg-[radial-gradient(circle_at_18%_20%,rgba(255,255,255,0.85),transparent_26%),radial-gradient(circle_at_82%_14%,rgba(158,107,22,0.16),transparent_28%),radial-gradient(circle_at_70%_84%,rgba(228,201,149,0.28),transparent_32%)]",
        glowPrimary: "bg-[#d4a54c]/25 mix-blend-multiply",
        glowSecondary: "bg-[#efe4cf]/70 mix-blend-multiply",
        heading: "text-[#262018]",
        description: "text-[#5b5040]",
      };
    case "prx-high-contrast-light":
    case "zai-light":
      return {
        meshBase: "#f8f8f8",
        meshLight: "#80beff",
        panel:
          "bg-[linear-gradient(180deg,#ffffff_0%,#f8f8f8_42%,#ebf4ff_100%)] before:absolute before:inset-0 before:content-[''] before:bg-[radial-gradient(circle_at_18%_20%,rgba(255,255,255,0.9),transparent_24%),radial-gradient(circle_at_82%_14%,rgba(11,127,255,0.2),transparent_26%),radial-gradient(circle_at_70%_84%,rgba(128,190,255,0.2),transparent_30%)]",
        glowPrimary: "bg-[#80BEFF]/45 mix-blend-multiply",
        glowSecondary: "bg-[#EBF4FF]/80 mix-blend-multiply",
        heading: "text-[#0D0D0D]",
        description: "text-[#5C5C5C]",
      };
    case "prx-obsidian-gold":
      return {
        meshBase: "#1c1810",
        meshLight: "#e5b359",
        panel:
          "bg-[linear-gradient(180deg,#111113_0%,#181612_48%,#2a2213_100%)] before:absolute before:inset-0 before:content-[''] before:bg-[radial-gradient(circle_at_18%_18%,rgba(229,179,89,0.16),transparent_26%),radial-gradient(circle_at_82%_14%,rgba(229,179,89,0.14),transparent_28%),radial-gradient(circle_at_66%_84%,rgba(160,120,50,0.18),transparent_32%)]",
        glowPrimary: "bg-[#e5b359]/18 mix-blend-screen",
        glowSecondary: "bg-[#9e7428]/16 mix-blend-screen",
        heading: "text-[#f4f1ea]",
        description: "text-[#b8ae9b]",
      };
    case "prx-midnight-blue":
      return {
        meshBase: "#0b1a36",
        meshLight: "#60a5fa",
        panel:
          "bg-[linear-gradient(180deg,#0b1220_0%,#0f1c35_48%,#162b52_100%)] before:absolute before:inset-0 before:content-[''] before:bg-[radial-gradient(circle_at_18%_18%,rgba(96,165,250,0.18),transparent_26%),radial-gradient(circle_at_82%_14%,rgba(56,189,248,0.16),transparent_28%)]",
        glowPrimary: "bg-[#60a5fa]/20 mix-blend-screen",
        glowSecondary: "bg-[#38bdf8]/16 mix-blend-screen",
        heading: "text-[#edf2f7]",
        description: "text-[#a3b4cc]",
      };
    case "prx-catppuccin-mocha":
      return {
        meshBase: "#24243a",
        meshLight: "#b4befe",
        panel:
          "bg-[linear-gradient(180deg,#1e1e2e_0%,#25253a_48%,#313244_100%)] before:absolute before:inset-0 before:content-[''] before:bg-[radial-gradient(circle_at_18%_18%,rgba(180,190,254,0.18),transparent_26%),radial-gradient(circle_at_82%_14%,rgba(203,166,247,0.15),transparent_28%)]",
        glowPrimary: "bg-[#b4befe]/18 mix-blend-screen",
        glowSecondary: "bg-[#cba6f7]/14 mix-blend-screen",
        heading: "text-[#cdd6f4]",
        description: "text-[#a6adc8]",
      };
    case "prx-forest-slate":
      return {
        meshBase: "#102420",
        meshLight: "#52c49b",
        panel:
          "bg-[linear-gradient(180deg,#0f1715_0%,#13221e_48%,#1a332b_100%)] before:absolute before:inset-0 before:content-[''] before:bg-[radial-gradient(circle_at_18%_18%,rgba(82,196,155,0.18),transparent_26%),radial-gradient(circle_at_82%_14%,rgba(45,212,191,0.12),transparent_28%)]",
        glowPrimary: "bg-[#52c49b]/18 mix-blend-screen",
        glowSecondary: "bg-[#2dd4bf]/12 mix-blend-screen",
        heading: "text-[#e6f0ec]",
        description: "text-[#9cb5ac]",
      };
    case "zai-dark":
      return {
        meshBase: "#001d3d",
        meshLight: "#80beff",
        panel:
          "bg-[linear-gradient(180deg,#161616_0%,#202020_42%,#001d3d_100%)] before:absolute before:inset-0 before:content-[''] before:bg-[radial-gradient(circle_at_18%_18%,rgba(64,153,255,0.18),transparent_24%),radial-gradient(circle_at_82%_12%,rgba(128,190,255,0.2),transparent_26%),radial-gradient(circle_at_66%_84%,rgba(153,199,255,0.16),transparent_28%)]",
        glowPrimary: "bg-[#4099FF]/22 mix-blend-screen",
        glowSecondary: "bg-[#80BEFF]/16 mix-blend-screen",
        heading: "text-[#F8F8F8]",
        description: "text-[#ADADAD]",
      };
    case "dark":
    case "system":
    default:
      return {
        meshBase: "#060816",
        meshLight: "#60a5fa",
        panel:
          "bg-[linear-gradient(180deg,#060816_0%,#0b1333_38%,#12245a_72%,#173474_100%)] before:absolute before:inset-0 before:content-[''] before:bg-[radial-gradient(circle_at_16%_20%,rgba(165,243,252,0.14),transparent_22%),radial-gradient(circle_at_82%_14%,rgba(96,165,250,0.18),transparent_24%),radial-gradient(circle_at_68%_84%,rgba(56,189,248,0.14),transparent_28%),linear-gradient(180deg,rgba(255,255,255,0.04),rgba(255,255,255,0))]",
        glowPrimary: "bg-cyan-300/22 mix-blend-screen",
        glowSecondary: "bg-blue-400/18 mix-blend-screen",
        heading: "text-slate-50",
        description: "text-slate-200/72",
      };
  }
}

export function useResolvedThemeHeroPalette(): ThemeHeroPalette {
  const theme = useZCodeStore((state) => state.theme);
  // 主题存储可能是旧值 light/dark，但实际应用的是 Zai Light/Zai Dark；
  // 背景调色板必须跟实际主题一致，否则登录页会出现蓝色渐变与页面主题不匹配。
  const appliedTheme =
    theme === "system"
      ? resolveTheme(theme) === "dark"
        ? "zai-dark"
        : "zai-light"
      : normalizeThemePreference(theme);

  return getThemeHeroPalette(appliedTheme);
}

export function ThemeHeroVisual(props: {
  className?: string;
  contentClassName?: string;
  children?: ReactNode;
}) {
  const palette = useResolvedThemeHeroPalette();

  return (
    <div className={cn("relative overflow-hidden", palette.panel, props.className)}>
      <div
        className={cn(
          "pointer-events-none absolute left-[-12%] top-[18%] h-[42rem] w-[42rem] rounded-full blur-3xl",
          palette.glowPrimary,
        )}
      />
      <div
        className={cn(
          "pointer-events-none absolute right-[-18%] bottom-[-14%] h-[36rem] w-[36rem] rounded-full blur-3xl",
          palette.glowSecondary,
        )}
      />
      {props.children ? (
        <div className={cn("relative z-10", props.contentClassName)}>{props.children}</div>
      ) : null}
    </div>
  );
}
