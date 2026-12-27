export const PRX_THEME_IDS = [
  "prx-obsidian-gold",
  "prx-midnight-blue",
  "prx-catppuccin-mocha",
  "prx-forest-slate",
  "prx-warm-parchment",
  "prx-high-contrast-light",
] as const;

export type PrxThemeId = (typeof PRX_THEME_IDS)[number];

export const CONCRETE_THEME_IDS = [
  "zai-dark",
  "zai-light",
  ...PRX_THEME_IDS,
] as const;

export type ConcreteTheme = (typeof CONCRETE_THEME_IDS)[number];
export type ResolvedTheme = "light" | "dark";
export type Theme = "light" | "dark" | "system" | ConcreteTheme;

export interface ThemeMeta {
  readonly id: ConcreteTheme;
  readonly polarity: ResolvedTheme;
  readonly bg: string;
  readonly panel: string;
  readonly fg: string;
  readonly accent: string;
  readonly recommendedShikiTheme: string;
}

export const THEME_REGISTRY: Readonly<Record<ConcreteTheme, ThemeMeta>> = {
  "zai-dark": {
    id: "zai-dark",
    polarity: "dark",
    bg: "#161616",
    panel: "#202020",
    fg: "#f5f5f5",
    accent: "#ffffff",
    recommendedShikiTheme: "github-dark",
  },
  "zai-light": {
    id: "zai-light",
    polarity: "light",
    bg: "#f8f8f8",
    panel: "#ffffff",
    fg: "#171717",
    accent: "#000000",
    recommendedShikiTheme: "github-light",
  },
  "prx-obsidian-gold": {
    id: "prx-obsidian-gold",
    polarity: "dark",
    bg: "#111113",
    panel: "#18181b",
    fg: "#f4f1ea",
    accent: "#e5b359",
    recommendedShikiTheme: "vitesse-dark",
  },
  "prx-midnight-blue": {
    id: "prx-midnight-blue",
    polarity: "dark",
    bg: "#0b1220",
    panel: "#111a2e",
    fg: "#e6edf7",
    accent: "#60a5fa",
    recommendedShikiTheme: "tokyo-night",
  },
  "prx-catppuccin-mocha": {
    id: "prx-catppuccin-mocha",
    polarity: "dark",
    bg: "#1e1e2e",
    panel: "#181825",
    fg: "#cdd6f4",
    accent: "#b4befe",
    recommendedShikiTheme: "catppuccin-mocha",
  },
  "prx-forest-slate": {
    id: "prx-forest-slate",
    polarity: "dark",
    bg: "#0f1715",
    panel: "#16211e",
    fg: "#e4eee9",
    accent: "#52c49b",
    recommendedShikiTheme: "vitesse-dark",
  },
  "prx-warm-parchment": {
    id: "prx-warm-parchment",
    polarity: "light",
    bg: "#f7f2e8",
    panel: "#efe8d8",
    fg: "#2a241c",
    accent: "#9e6b16",
    recommendedShikiTheme: "catppuccin-latte",
  },
  "prx-high-contrast-light": {
    id: "prx-high-contrast-light",
    polarity: "light",
    bg: "#ffffff",
    panel: "#f3f4f6",
    fg: "#0a0a0a",
    accent: "#0b57d0",
    recommendedShikiTheme: "github-light-high-contrast",
  },
};

export const SELECTABLE_THEME_IDS: readonly ("system" | ConcreteTheme)[] = [
  "system",
  "prx-obsidian-gold",
  "prx-midnight-blue",
  "prx-catppuccin-mocha",
  "prx-forest-slate",
  "prx-warm-parchment",
  "prx-high-contrast-light",
  "zai-dark",
  "zai-light",
];

export const CONCRETE_THEME_CLASS_NAMES: readonly string[] = CONCRETE_THEME_IDS.map(
  (id) => `theme-${id}`,
);

export function isThemeId(value: unknown): value is Theme {
  if (typeof value !== "string") return false;
  if (value === "light" || value === "dark" || value === "system") return true;
  return Object.prototype.hasOwnProperty.call(THEME_REGISTRY, value);
}

export function normalizeThemePreference(theme: Theme): "system" | ConcreteTheme {
  if (theme === "dark") return "zai-dark";
  if (theme === "light") return "zai-light";
  return theme;
}

export function resolveThemePolarity(theme: Theme, systemDark = false): ResolvedTheme {
  if (theme === "system") return systemDark ? "dark" : "light";
  if (theme === "dark") return "dark";
  if (theme === "light") return "light";
  return THEME_REGISTRY[theme]?.polarity ?? "dark";
}

export function resolveConcreteTheme(theme: Theme, systemDark = false): ConcreteTheme {
  if (theme === "system") return systemDark ? "zai-dark" : "zai-light";
  const normalized = normalizeThemePreference(theme);
  return normalized === "system" ? (systemDark ? "zai-dark" : "zai-light") : normalized;
}

/** Legacy external webviews only understand "zai-dark" | "zai-light". */
export function toLegacyEmbeddedTheme(theme: Theme, systemDark = false): "zai-dark" | "zai-light" {
  return resolveThemePolarity(theme, systemDark) === "dark" ? "zai-dark" : "zai-light";
}
