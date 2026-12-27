import { useEffect, useState, useCallback } from "react";
import {
  CONCRETE_THEME_IDS,
  isThemeId,
  normalizeThemePreference,
  resolveConcreteTheme,
  resolveThemePolarity,
  THEME_REGISTRY,
  type ConcreteTheme,
  type ResolvedTheme,
  type Theme,
} from "@zcode/shared";

export type { ConcreteTheme, ResolvedTheme, Theme };
export { normalizeThemePreference };

const STORAGE_KEY = "zcode-theme";
const BROWSER_THEME_SURFACE_ATTRIBUTE = "data-zcode-browser-theme-surface";

function getSystemTheme(): ResolvedTheme {
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function resolveTheme(theme: Theme): ResolvedTheme {
  return resolveThemePolarity(theme, theme === "system" ? getSystemTheme() === "dark" : false);
}

function setThemeMetaContent(name: "theme-color" | "color-scheme", content: string) {
  let meta = document.querySelector<HTMLMetaElement>(`meta[name="${name}"]`);
  if (!meta) {
    meta = document.createElement("meta");
    meta.name = name;
    document.head.append(meta);
  }
  meta.content = content;
}

function syncBrowserThemeSurface(resolved: ResolvedTheme, appliedTheme: ConcreteTheme) {
  const root = document.documentElement;
  if (
    typeof root.hasAttribute !== "function" ||
    !root.hasAttribute(BROWSER_THEME_SURFACE_ATTRIBUTE)
  ) {
    return;
  }

  root.setAttribute(BROWSER_THEME_SURFACE_ATTRIBUTE, resolved);
  root.style.colorScheme = resolved;
  setThemeMetaContent("color-scheme", resolved);

  const background =
    getComputedStyle(root).getPropertyValue("--color-background").trim() ||
    THEME_REGISTRY[appliedTheme]?.bg;
  if (background) {
    setThemeMetaContent("theme-color", background);
  }
}

export function applyTheme(theme: Theme) {
  const systemDark = theme === "system" ? getSystemTheme() === "dark" : false;
  const resolved = resolveThemePolarity(theme, systemDark);
  const appliedTheme = resolveConcreteTheme(theme, systemDark);
  const classes = document.documentElement.classList;
  classes.toggle("dark", resolved === "dark");
  for (const id of CONCRETE_THEME_IDS) {
    classes.toggle(`theme-${id}`, appliedTheme === id);
  }
  syncBrowserThemeSurface(resolved, appliedTheme);
}

export function useTheme() {
  const [theme, setThemeState] = useState<Theme>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return isThemeId(saved) ? normalizeThemePreference(saved) : "prx-obsidian-gold";
  });

  const setTheme = useCallback((t: Theme) => {
    const normalizedTheme = normalizeThemePreference(t);
    localStorage.setItem(STORAGE_KEY, normalizedTheme);
    setThemeState(normalizedTheme);
    applyTheme(normalizedTheme);
  }, []);

  useEffect(() => {
    applyTheme(theme);

    if (theme !== "system") return;

    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const handler = () => applyTheme("system");
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, [theme]);

  return { theme, setTheme } as const;
}
