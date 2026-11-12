import { getSiteConfig } from "@/lib/siteConfig";
import { typeMapping } from "@/lib/typeMapping";
import type { SiteConfig } from "@/types/siteConfig";

/** Item floor segments enabled for the site (excludes actress hub). */
export function getNewListFloors(
  config: SiteConfig = getSiteConfig(),
): string[] {
  return config.features.floors
    .filter((key) => key !== "actress" && typeMapping[key])
    .map((key) => typeMapping[key].floor);
}

/** Site fixed genres for /new (empty = no genre filter). */
export function getNewListGenreNames(
  config: SiteConfig = getSiteConfig(),
): string[] {
  return (config.filters.defaultGenreNames ?? []).filter(Boolean);
}
