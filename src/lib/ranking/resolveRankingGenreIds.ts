import { getSiteConfig } from "@/lib/siteConfig";
import { supabaseServer as supabase } from "@/lib/supabaseServer";
import {
  getRankingGenreNames,
} from "@/lib/ranking/siteRankingScope";
import type { SiteConfig } from "@/types/siteConfig";
import { createCachedServerFn } from "@/lib/serverCache";

/** Sync genre IDs from site config (defaultGenreId / defaultGenreIds). */
export function getConfiguredRankingGenreIds(
  config: SiteConfig = getSiteConfig(),
): number[] {
  const ids = new Set<number>();
  const single = config.filters.defaultGenreId;
  if (single != null && Number.isFinite(Number(single))) {
    ids.add(Number(single));
  }
  for (const raw of config.filters.defaultGenreIds ?? []) {
    const n = Number(raw);
    if (Number.isFinite(n)) ids.add(n);
  }
  return [...ids].sort((a, b) => a - b);
}

async function resolveRankingGenreIdsUncached(
  siteId: string,
  service: string,
  floor: string,
  namesKey: string,
  configuredKey: string,
): Promise<number[]> {
  const configured = configuredKey
    ? configuredKey.split("|").map(Number).filter(Number.isFinite)
    : [];
  const names = namesKey
    ? namesKey.split("|").map((s) => s.trim()).filter(Boolean)
    : [];
  const resolved = new Set<number>(configured);

  if (names.length) {
    try {
      const { data, error } = await supabase
        .from("mst_genre_sort")
        .select("genre_id, genres_name")
        .eq("service_code", service)
        .eq("floor_code", floor)
        .in("genres_name", names);

      if (error) {
        console.error(
          `[resolveRankingGenreIds] ${siteId} ${service}/${floor}:`,
          error.message,
        );
      } else {
        for (const row of data ?? []) {
          const id = Number(row.genre_id);
          if (Number.isFinite(id)) resolved.add(id);
        }
      }
    } catch (e) {
      console.error(
        `[resolveRankingGenreIds] ${siteId} ${service}/${floor}:`,
        e,
      );
    }
  }

  return [...resolved].sort((a, b) => a - b);
}

const resolveRankingGenreIdsCached = createCachedServerFn(
  resolveRankingGenreIdsUncached,
  "resolveRankingGenreIds",
  { revalidate: 3600, tags: ["ranking-genre-ids"] },
);

/**
 * Resolve site fixed genres to FANZA genre_ids via mst_genre_sort.
 * Merges configured defaultGenreId(s) with name lookups for the site primary floor.
 */
export async function resolveSiteRankingGenreIds(
  config: SiteConfig = getSiteConfig(),
): Promise<number[]> {
  const names = getRankingGenreNames(config);
  const configured = getConfiguredRankingGenreIds(config);
  if (!names.length && !configured.length) return [];

  return resolveRankingGenreIdsCached(
    config.id,
    config.dmm.service,
    config.dmm.floor,
    names.join("|"),
    configured.join("|"),
  );
}
