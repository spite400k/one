import type { GenreBlock, TrendingGenre } from "@/types/mstGenreSort";

export const GENRE_RANKING_LIMIT = 10;
export const GENRE_ITEMS_LIMIT = 6;
export const EXCLUDED_SORT_THRESHOLD = 999;

export type RankingItemRow = {
  rank: number;
  content_id: string;
  genre_ids: number[] | null;
  title: string;
  image_small_url: string | null;
  image_large_url: string | null;
  release_date: string | null;
};

export function scoreGenreFromRankings(
  rankings: Array<Pick<RankingItemRow, "rank" | "genre_ids">>,
  isEligible: (genreId: number) => boolean = () => true
): Map<number, number> {
  const scores = new Map<number, number>();

  for (const row of rankings) {
    for (const genreId of row.genre_ids ?? []) {
      if (!isEligible(genreId)) continue;
      scores.set(genreId, (scores.get(genreId) ?? 0) + (101 - row.rank));
    }
  }

  return scores;
}

export function topGenresFromScores(
  scores: Map<number, number>,
  limit: number = GENRE_RANKING_LIMIT
): Array<{ genre_id: number; score: number; sort: number }> {
  return [...scores.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([genre_id, score], index) => ({
      genre_id,
      score,
      sort: index + 1,
    }));
}

export function pickRankingItemsForGenre(
  genreId: number,
  rankings: RankingItemRow[],
  limit: number = GENRE_ITEMS_LIMIT
): RankingItemRow[] {
  return rankings
    .filter((row) => row.genre_ids?.includes(genreId))
    .sort((a, b) => a.rank - b.rank)
    .slice(0, limit)
    .map((row) => ({
      content_id: row.content_id,
      title: row.title,
      image_small_url: row.image_small_url,
      image_large_url: row.image_large_url,
      release_date: row.release_date,
      genre_ids: row.genre_ids,
      rank: row.rank,
    }));
}

export function formatGenreWeekLabel(year: number, week: number): string {
  return `${year}年第${String(week).padStart(2, "0")}週`;
}

export const TRENDING_RANK_DIFF_THRESHOLD = 3;

/** 前週順位との差（正 = 順位上昇） */
export function computeRankDiff(
  currentSort: number,
  prevSort: number | null | undefined
): number | null {
  if (prevSort == null) return null;
  return prevSort - currentSort;
}

export function buildTrendingGenres(genres: GenreBlock[]): TrendingGenre[] {
  return genres
    .filter((block) => {
      const { rank_diff: diff, is_new: isNew, sort } = block.genre;
      if (isNew && sort <= 5) return true;
      return diff != null && diff >= TRENDING_RANK_DIFF_THRESHOLD;
    })
    .sort((a, b) => {
      if (a.genre.is_new && !b.genre.is_new) return -1;
      if (!a.genre.is_new && b.genre.is_new) return 1;
      return (b.genre.rank_diff ?? 0) - (a.genre.rank_diff ?? 0);
    })
    .map((block) => ({
      genre_id: block.genre.genre_id,
      genres_name: block.genre.genres_name,
      sort: block.genre.sort,
      rank_diff: block.genre.rank_diff ?? null,
      is_new: block.genre.is_new ?? false,
      genre_ruby: block.genre.genre_ruby,
    }));
}
