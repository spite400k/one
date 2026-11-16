import type { CSSProperties } from "react";
import type {
  SiteConfig,
  SiteThemeAppearance,
  SiteThemeConfig,
} from "@/types/siteConfig";
import { getSiteConfig } from "@/lib/siteConfig";

const HEX = /^#([0-9a-fA-F]{6})$/;

const HEX_KEYS = [
  "primary",
  "primaryHover",
  "accent",
  "background",
  "surface",
] as const satisfies ReadonlyArray<keyof SiteThemeConfig>;

export const DEFAULT_SITE_THEME: SiteThemeConfig = {
  primary: "#fb7185",
  primaryHover: "#e11d48",
  accent: "#fecdd3",
  background: "#3f1a28",
  surface: "#552436",
  appearance: "dark",
};

export function assertSiteTheme(theme: SiteThemeConfig): SiteThemeConfig {
  for (const key of HEX_KEYS) {
    const value = theme[key];
    if (!HEX.test(value)) {
      throw new Error(
        `Invalid theme.${key} "${value}". Expected #RRGGBB hex.`,
      );
    }
  }
  if (
    theme.appearance != null &&
    theme.appearance !== "light" &&
    theme.appearance !== "dark"
  ) {
    throw new Error(
      `Invalid theme.appearance "${String(theme.appearance)}". Expected "light" | "dark".`,
    );
  }
  return theme;
}

export function getSiteAppearance(
  config: SiteConfig = getSiteConfig(),
): SiteThemeAppearance {
  return config.theme.appearance === "light" ? "light" : "dark";
}

/** 本文色（light=濃色 / dark=淡色） */
export function getSiteForeground(
  config: SiteConfig = getSiteConfig(),
): string {
  return getSiteAppearance(config) === "light" ? "#171717" : "#f5f5f5";
}

/** 控えめ本文色 */
export function getSiteMutedForeground(
  config: SiteConfig = getSiteConfig(),
): string {
  return getSiteAppearance(config) === "light" ? "#57534e" : "#a3a3a3";
}

/**
 * CSS custom properties + 実色を <html>/<body> に注入。
 * カスタムプロパティだけだとビルド済み CSS 側で解決されないことがあるため、
 * backgroundColor / color も直接渡す。
 */
export function getSiteThemeStyle(
  config: SiteConfig = getSiteConfig(),
): CSSProperties {
  const theme = assertSiteTheme(config.theme ?? DEFAULT_SITE_THEME);
  const appearance = getSiteAppearance(config);
  const isLight = appearance === "light";
  const fg = getSiteForeground(config);
  const muted = getSiteMutedForeground(config);

  return {
    ["--site-primary" as string]: theme.primary,
    ["--site-primary-hover" as string]: theme.primaryHover,
    ["--site-accent" as string]: theme.accent,
    ["--site-bg" as string]: theme.background,
    ["--site-surface" as string]: theme.surface,
    ["--site-fg" as string]: fg,
    ["--site-muted" as string]: muted,
    ["--site-border" as string]: isLight
      ? "rgba(23, 23, 23, 0.12)"
      : "rgba(255, 255, 255, 0.1)",
    ["--site-hover" as string]: isLight ? "#e7e5e4" : "#262626",
    ["--background" as string]: theme.background,
    ["--foreground" as string]: fg,
    // 実色（stylesheet の var(--site-*) が効かない環境向けの保険）
    backgroundColor: theme.background,
    color: fg,
  };
}
