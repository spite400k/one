import type { WeeklyRankingItem, WeeklyRankingResponse } from "@/lib/ranking";
import { applySiteWeeklyGenreFilter } from "@/lib/ranking/applySiteWeeklyGenreFilter";
import { fetchMaterializedGenreItemRanking } from "@/lib/ranking/genreItemRankingMaterialized";
import { resolveSiteRankingGenreIds } from "@/lib/ranking/resolveRankingGenreIds";
import { shouldFilterRankingByGenre } from "@/lib/ranking/siteRankingScope";
import { getSiteConfig } from "@/lib/siteConfig";
import { supabaseServer } from "@/lib/supabaseServer";
import type { SiteConfig } from "@/types/siteConfig";

/**
 * Resolve weekly chart items for the active site axis.
 * Genre-axis: prefer materialized genre_id rows, else filter floor chart by IDs/names.
 */
export async function loadSiteScopedWeeklyItems(
  ranking: WeeklyRankingResponse | null | undefined,
  service: string,
  floor: string,
  config: SiteConfig = getSiteConfig(),
): Promise<WeeklyRankingItem[]> {
  const items = ranking?.items ?? [];
  if (!shouldFilterRankingByGenre(config)) return items;

  const genreIds = await resolveSiteRankingGenreIds(config);
  const page = ranking?.page;
  if (genreIds.length && page) {
    const year = Number(page.year);
    const week = Number(page.week);
    if (Number.isFinite(year) && Number.isFinite(week)) {
      const materialized = await fetchMaterializedGenreItemRanking(
        supabaseServer,
        service,
        floor,
        year,
        week,
        genreIds,
      );
      if (materialized?.length) return materialized;
    }
  }

  return applySiteWeeklyGenreFilter(items, { config, genreIds });
}
