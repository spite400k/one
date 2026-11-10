import type { Metadata } from "next";
import { isIndexableArchiveDate, isWithinLookbackWeeks } from "@/lib/seo/isoWeek";

/**
 * インデックス / sitemap 掲載のしきい値（scripts/indexingPolicy.js と同期）。
 * 作品・ジャンルは GSC インデックス済み URL を残し、未登録の新規掲載は MAX_DISCOVERY_URLS 件まで。
 * 女優は質ゲート必須（GSC 祖父化なし）。件数は MAX_ACTRESS_URLS で上限。
 */
export const INDEXING_POLICY = {
  /** レビュー件数としきい値。週間ランキング外の作品を検索対象に戻す */
  MIN_REVIEW_COUNT: 10,
  MIN_REVIEW_AVERAGE: 3.5,
  /**
   * 新着枠の日数。薄い新着が sitemap を圧迫し「クロール済み未インデックス」になるため短くする。
   */
  NEW_ITEM_DAYS: 3,
  /** 新着枠に入れる最低レビュー数 */
  NEW_ITEM_MIN_REVIEW_COUNT: 8,
  /** 女優 sitemap: AI 解説に加え、掲載に必要な最低出演作品数 */
  MIN_ACTRESS_WORK_COUNT: 15,
  /** 女優 AI 本文（summary+career+appeal）の最低文字数 */
  MIN_ACTRESS_AI_CHARS: 200,
  /**
   * ジャンル詳細: 週間ランキング未掲載でも掲載する最終更新からの日数。
   * 0 のとき週間ランキング掲載のみ。
   */
  GENRE_ACTIVE_DAYS: 0,
  /**
   * 作品を「週間ランキング掲載」扱いにする遡及週数。
   * 全履歴を対象にすると薄い過去作が sitemap に残り続ける。
   */
  WEEKLY_RANKING_LOOKBACK_WEEKS: 12,
  /** 週次アーカイブ（ランキング日付・ジャンル週次）を index する週数 */
  ARCHIVE_INDEX_WEEKS: 2,
  /**
   * 未登録ページを sitemap に足す上限。
   * 条件を満たす作品・女優が 50 件で切れないようにする。
   */
  MAX_DISCOVERY_URLS: 4000,
  /** 女優詳細の sitemap / allowlist 上限（スコア上位） */
  MAX_ACTRESS_URLS: 80,
} as const;

export type ProductIndexInput = {
  content_id: string;
  review_count?: number | null;
  review_average?: number | null;
  created_at?: string | null;
};

export type ActressIndexInput = {
  actress_id: number | string;
  ai_summary?: string | null;
  ai_career?: string | null;
  ai_appeal?: string | null;
};

export type GenreIndexInput = {
  genre_id: number | string;
  last_updated?: string | null;
};

export type WeeklyRankingRow = {
  content_id?: string | null;
  year?: number | string | null;
  week?: number | string | null;
};

/** レビュー・新着などページ単体で判定できるシグナル */
export function isIndexableProductBySignals(item: ProductIndexInput): boolean {
  const reviewCount = item.review_count ?? 0;
  const reviewAverage = item.review_average ?? 0;

  if (
    reviewCount >= INDEXING_POLICY.MIN_REVIEW_COUNT &&
    reviewAverage >= INDEXING_POLICY.MIN_REVIEW_AVERAGE
  ) {
    return true;
  }

  if (item.created_at && reviewCount >= INDEXING_POLICY.NEW_ITEM_MIN_REVIEW_COUNT) {
    const ageDays =
      (Date.now() - new Date(item.created_at).getTime()) / (1000 * 60 * 60 * 24);
    if (ageDays <= INDEXING_POLICY.NEW_ITEM_DAYS) {
      return true;
    }
  }

  return false;
}

export function actressAiCharCount(
  actress: Pick<ActressIndexInput, "ai_summary" | "ai_career" | "ai_appeal">,
): number {
  return [actress.ai_summary, actress.ai_career, actress.ai_appeal]
    .map((v) => (typeof v === "string" ? v.trim() : ""))
    .join("").length;
}

export function hasActressAiContent(
  actress: Pick<ActressIndexInput, "ai_summary" | "ai_career" | "ai_appeal">,
): boolean {
  return actressAiCharCount(actress) >= INDEXING_POLICY.MIN_ACTRESS_AI_CHARS;
}

/**
 * 女優詳細を sitemap / noindex 判定の対象とするか。
 * 十分な AI 解説あり、かつ出演作品がしきい値以上。
 */
export function isIndexableActressBySignals(
  actress: ActressIndexInput,
  workCount = 0,
): boolean {
  return (
    hasActressAiContent(actress) &&
    workCount >= INDEXING_POLICY.MIN_ACTRESS_WORK_COUNT
  );
}

/**
 * ジャンル詳細を sitemap 対象とするか。
 * 作品が紐づかないジャンルは除外。
 * GENRE_ACTIVE_DAYS > 0 なら直近更新も可。0 なら週間ランキング掲載のみ。
 */
export function isIndexableGenreBySignals(
  genre: GenreIndexInput,
  options?: { weeklyGenreIds?: ReadonlySet<number>; now?: number },
): boolean {
  if (!genre.last_updated) return false;

  const id = Number(genre.genre_id);
  if (Number.isFinite(id) && options?.weeklyGenreIds?.has(id)) {
    return true;
  }

  if (INDEXING_POLICY.GENRE_ACTIVE_DAYS <= 0) {
    return false;
  }

  const updatedAt = new Date(genre.last_updated).getTime();
  if (Number.isNaN(updatedAt)) return false;

  const now = options?.now ?? Date.now();
  const ageDays = (now - updatedAt) / (1000 * 60 * 60 * 24);
  return ageDays <= INDEXING_POLICY.GENRE_ACTIVE_DAYS;
}

export function isRecentWeeklyRankingRow(
  row: WeeklyRankingRow,
  now: Date = new Date(),
): boolean {
  if (row.year == null || row.week == null) return false;
  return isWithinLookbackWeeks(
    row.year,
    row.week,
    INDEXING_POLICY.WEEKLY_RANKING_LOOKBACK_WEEKS,
    now,
  );
}

export function isIndexableWeeklyArchive(
  date: string,
  now: Date = new Date(),
): boolean {
  return isIndexableArchiveDate(date, INDEXING_POLICY.ARCHIVE_INDEX_WEEKS, now);
}

/**
 * 内部リンクのクロール誘導用。
 * シグナル不足の作品はユーザー遷移は残しつつ nofollow。
 */
export function productDiscoveryRel(
  item: Pick<ProductIndexInput, "review_count" | "review_average" | "created_at">,
): "nofollow" | undefined {
  return isIndexableProductBySignals({
    content_id: "_",
    review_count: item.review_count,
    review_average: item.review_average,
    created_at: item.created_at,
  })
    ? undefined
    : "nofollow";
}

export function productRobots(indexable: boolean): NonNullable<Metadata["robots"]> {
  return indexable
    ? { index: true, follow: true }
    : { index: false, follow: false };
}
