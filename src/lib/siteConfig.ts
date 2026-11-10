import type { SiteConfig, SiteFloorKey } from "@/types/siteConfig";
import kyonyuAv from "../../sites/kyonyu-av.json";

const SITE_REGISTRY: Record<string, SiteConfig> = {
  "kyonyu-av": kyonyuAv as SiteConfig,
};

export const DEFAULT_SITE_ID = "kyonyu-av";

/** Resolve active site id from env (client uses NEXT_PUBLIC_SITE_ID). */
export function resolveSiteId(
  env: NodeJS.ProcessEnv = process.env,
): string {
  return (
    env.NEXT_PUBLIC_SITE_ID?.trim() ||
    env.SITE_ID?.trim() ||
    DEFAULT_SITE_ID
  );
}

export function getSiteConfig(
  siteId: string = resolveSiteId(),
): SiteConfig {
  const config = SITE_REGISTRY[siteId];
  if (!config) {
    const known = Object.keys(SITE_REGISTRY).join(", ");
    throw new Error(
      `Unknown SITE_ID "${siteId}". Known ids: ${known || "(none)"}`,
    );
  }
  return config;
}

/** Merge request genres with site defaultGenreNames (unique, defaults first). */
export function mergeDefaultGenres(
  requestGenres: string[] | undefined | null,
  config: SiteConfig = getSiteConfig(),
): string[] {
  const defaults = config.filters.defaultGenreNames ?? [];
  const extra = (requestGenres ?? []).filter(Boolean);
  const seen = new Set<string>();
  const merged: string[] = [];
  for (const g of [...defaults, ...extra]) {
    if (!g || seen.has(g)) continue;
    seen.add(g);
    merged.push(g);
  }
  return merged;
}

export function isFloorAllowed(
  floorKey: string,
  config: SiteConfig = getSiteConfig(),
): floorKey is SiteFloorKey {
  return (config.features.floors as string[]).includes(floorKey);
}

export function listRegisteredSiteIds(): string[] {
  return Object.keys(SITE_REGISTRY);
}

export function getBrandTitle(
  pageTitle: string,
  config: SiteConfig = getSiteConfig(),
): string {
  return `${pageTitle}${config.brand.titleSuffix}`;
}

/** Document title brand suffix (e.g. "｜巨乳AVナビ") */
export function getBrandSuffix(
  config: SiteConfig = getSiteConfig(),
): string {
  return config.brand.titleSuffix;
}

export function getBrandName(
  config: SiteConfig = getSiteConfig(),
): string {
  return config.brand.name;
}
