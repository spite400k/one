import { supabaseServer as supabase } from "@/lib/supabaseServer";

export type RankingHistoryEntry = {
  content_id: string;
  year: number;
  week: number;
  rank: number;
};

export function weekSortKey(year: number | string, week: number | string): number {
  return Number(year) * 100 + Number(week);
}

/** 古い週 → 新しい週 の順に並べ替え */
export function sortRankingHistoryChronological(
  entries: RankingHistoryEntry[],
): RankingHistoryEntry[] {
  return [...entries].sort(
    (a, b) => weekSortKey(a.year, a.week) - weekSortKey(b.year, b.week),
  );
}

export function groupRankingHistoryByContent(
  rows: RankingHistoryEntry[],
  limitPerItem: number,
): Record<string, RankingHistoryEntry[]> {
  const grouped: Record<string, RankingHistoryEntry[]> = {};

  for (const row of rows) {
    if (!grouped[row.content_id]) grouped[row.content_id] = [];
    grouped[row.content_id].push(row);
  }

  for (const id of Object.keys(grouped)) {
    grouped[id] = sortRankingHistoryChronological(
      grouped[id]
        .sort(
          (a, b) => weekSortKey(b.year, b.week) - weekSortKey(a.year, a.week),
        )
        .slice(0, limitPerItem),
    );
  }

  return grouped;
}

export async function fetchBatchRankingHistory(
  contentIds: string[],
  limitPerItem = 4,
): Promise<Record<string, RankingHistoryEntry[]>> {
  const ids = [...new Set(contentIds.filter(Boolean))];
  if (!ids.length) return {};

  const { data, error } = await supabase
    .from("dmm_weekly_rankings")
    .select("content_id, year, week, rank")
    .in("content_id", ids)
    .order("year", { ascending: false })
    .order("week", { ascending: false });

  if (error) throw new Error(error.message);

  type RawRow = {
    content_id: string;
    year: number | string;
    week: number | string;
    rank: number | string;
  };

  const rows = ((data ?? []) as RawRow[]).map((row) => ({
    content_id: String(row.content_id),
    year: Number(row.year),
    week: Number(row.week),
    rank: Number(row.rank),
  }));

  return groupRankingHistoryByContent(rows, limitPerItem);
}

export function formatRankHistoryText(entries: RankingHistoryEntry[]): string {
  if (entries.length < 2) return "";
  return sortRankingHistoryChronological(entries)
    .map((e) => String(e.rank))
    .join(" → ");
}

export function bestRankFromHistory(entries: RankingHistoryEntry[]): number | null {
  if (!entries.length) return null;
  return Math.min(...entries.map((e) => e.rank));
}

export function consecutiveWeeksAtRank(
  entries: RankingHistoryEntry[],
  targetRank: number,
): number {
  const sorted = sortRankingHistoryChronological(entries);
  let count = 0;
  for (let i = sorted.length - 1; i >= 0; i--) {
    if (sorted[i].rank === targetRank) count++;
    else break;
  }
  return count;
}
