import type { CSSProperties } from "react";
import type { SiteConfig, SiteThemeConfig } from "@/types/siteConfig";
import { getSiteConfig } from "@/lib/siteConfig";

const HEX = /^#([0-9a-fA-F]{6})$/;

export const DEFAULT_SITE_THEME: SiteThemeConfig = {
  primary: "#e11d48",
  primaryHover: "#be123c",
  accent: "#fb7185",
  background: "#12080a",
  surface: "#1a0f12",
};

export function assertSiteTheme(theme: SiteThemeConfig): SiteThemeConfig {
  for (const [key, value] of Object.entries(theme) as [
    keyof SiteThemeConfig,
    string,
  ][]) {
    if (!HEX.test(value)) {
      throw new Error(
        `Invalid theme.${key} "${value}". Expected #RRGGBB hex.`,
      );
    }
  }
  return theme;
}

/** CSS custom properties injected on <html> for Tailwind site-* colors. */
export function getSiteThemeStyle(
  config: SiteConfig = getSiteConfig(),
): CSSProperties {
  const theme = assertSiteTheme(config.theme ?? DEFAULT_SITE_THEME);
  return {
    ["--site-primary" as string]: theme.primary,
    ["--site-primary-hover" as string]: theme.primaryHover,
    ["--site-accent" as string]: theme.accent,
    ["--site-bg" as string]: theme.background,
    ["--site-surface" as string]: theme.surface,
    ["--background" as string]: theme.background,
  };
}
