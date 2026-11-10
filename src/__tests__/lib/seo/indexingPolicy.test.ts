import { describe, expect, it } from "vitest";
import {
  INDEXING_POLICY,
  actressAiCharCount,
  isIndexableActressBySignals,
  isIndexableGenreBySignals,
  isIndexableProductBySignals,
  isIndexableWeeklyArchive,
  isRecentWeeklyRankingRow,
  productDiscoveryRel,
  productRobots,
} from "@/lib/seo/indexingPolicy";
import { isoYearWeek } from "@/lib/seo/isoWeek";

const LONG_AI = "あ".repeat(INDEXING_POLICY.MIN_ACTRESS_AI_CHARS);

describe("indexingPolicy", () => {
  it("indexes high-review products", () => {
    expect(
      isIndexableProductBySignals({
        content_id: "a",
        review_count: INDEXING_POLICY.MIN_REVIEW_COUNT,
        review_average: INDEXING_POLICY.MIN_REVIEW_AVERAGE,
      }),
    ).toBe(true);
  });

  it("excludes products below the review-count threshold", () => {
    expect(
      isIndexableProductBySignals({
        content_id: "a5",
        review_count: 9,
        review_average: 4.2,
        created_at: new Date(Date.now() - 40 * 86400000).toISOString(),
      }),
    ).toBe(false);
  });

  it("indexes recent products with enough reviews", () => {
    const recent = new Date(Date.now() - 2 * 86400000).toISOString();
    expect(
      isIndexableProductBySignals({
        content_id: "b",
        review_count: INDEXING_POLICY.NEW_ITEM_MIN_REVIEW_COUNT,
        created_at: recent,
      }),
    ).toBe(true);
  });

  it("excludes recent products below the new-item review floor", () => {
    const recent = new Date(Date.now() - 3 * 86400000).toISOString();
    expect(
      isIndexableProductBySignals({
        content_id: "b0",
        review_count: 1,
        created_at: recent,
      }),
    ).toBe(false);
  });

  it("excludes mid-age products outside the new-item window", () => {
    const mid = new Date(Date.now() - 20 * 86400000).toISOString();
    expect(
      isIndexableProductBySignals({
        content_id: "b40",
        review_count: 5,
        review_average: 4,
        created_at: mid,
      }),
    ).toBe(false);
  });

  it("excludes low-signal products", () => {
    const old = new Date(Date.now() - 200 * 86400000).toISOString();
    expect(
      isIndexableProductBySignals({
        content_id: "c",
        review_count: 1,
        review_average: 2,
        created_at: old,
      }),
    ).toBe(false);
  });

  it("productRobots uses nofollow for non-indexable pages", () => {
    expect(productRobots(false)).toEqual({ index: false, follow: false });
    expect(productRobots(true)).toEqual({ index: true, follow: true });
  });

  it("productDiscoveryRel nofollows thin listing cards", () => {
    expect(productDiscoveryRel({ review_count: 1 })).toBe("nofollow");
    expect(
      productDiscoveryRel({
        review_count: 9,
        review_average: 4,
      }),
    ).toBe("nofollow");
    expect(
      productDiscoveryRel({
        review_count: INDEXING_POLICY.MIN_REVIEW_COUNT,
        review_average: INDEXING_POLICY.MIN_REVIEW_AVERAGE,
      }),
    ).toBeUndefined();
  });

  it("documents search-expansion thresholds", () => {
    expect(INDEXING_POLICY.MIN_REVIEW_COUNT).toBe(10);
    expect(INDEXING_POLICY.MIN_REVIEW_AVERAGE).toBe(3.5);
    expect(INDEXING_POLICY.NEW_ITEM_DAYS).toBe(3);
    expect(INDEXING_POLICY.NEW_ITEM_MIN_REVIEW_COUNT).toBe(8);
    expect(INDEXING_POLICY.MIN_ACTRESS_WORK_COUNT).toBe(15);
    expect(INDEXING_POLICY.MIN_ACTRESS_AI_CHARS).toBe(200);
    expect(INDEXING_POLICY.MAX_ACTRESS_URLS).toBe(80);
    expect(INDEXING_POLICY.GENRE_ACTIVE_DAYS).toBe(0);
    expect(INDEXING_POLICY.WEEKLY_RANKING_LOOKBACK_WEEKS).toBe(12);
    expect(INDEXING_POLICY.ARCHIVE_INDEX_WEEKS).toBe(2);
    expect(INDEXING_POLICY.MAX_DISCOVERY_URLS).toBe(4000);
  });

  it("indexes actresses with long AI and enough works", () => {
    const enough = INDEXING_POLICY.MIN_ACTRESS_WORK_COUNT;
    expect(isIndexableActressBySignals({ actress_id: 1 }, enough)).toBe(false);
    expect(
      isIndexableActressBySignals({ actress_id: 2, ai_summary: "短文" }, enough),
    ).toBe(false);
    expect(
      isIndexableActressBySignals({ actress_id: 3, ai_summary: LONG_AI }, enough),
    ).toBe(true);
    expect(
      isIndexableActressBySignals(
        { actress_id: 4, ai_summary: LONG_AI },
        enough - 1,
      ),
    ).toBe(false);
    expect(actressAiCharCount({ ai_summary: LONG_AI })).toBe(
      INDEXING_POLICY.MIN_ACTRESS_AI_CHARS,
    );
  });

  it("indexes weekly-ranked genres only when GENRE_ACTIVE_DAYS is 0", () => {
    const now = Date.now();
    const recent = new Date(now - 7 * 86400000).toISOString();
    const weekly = new Set([10]);

    expect(
      isIndexableGenreBySignals(
        { genre_id: 10, last_updated: recent },
        { weeklyGenreIds: weekly, now },
      ),
    ).toBe(true);
    expect(
      isIndexableGenreBySignals(
        { genre_id: 1, last_updated: recent },
        { weeklyGenreIds: weekly, now },
      ),
    ).toBe(false);
    expect(
      isIndexableGenreBySignals({ genre_id: 3, last_updated: null }, { now }),
    ).toBe(false);
  });

  it("treats only recent weekly ranking rows as indexable", () => {
    const now = new Date("2026-08-17T00:00:00Z");
    const current = isoYearWeek(now);
    expect(
      isRecentWeeklyRankingRow(
        { content_id: "x", year: current.year, week: current.week },
        now,
      ),
    ).toBe(true);
    expect(
      isRecentWeeklyRankingRow({ content_id: "old", year: 2024, week: 1 }, now),
    ).toBe(false);
    expect(isRecentWeeklyRankingRow({ content_id: "n", year: null, week: 1 }, now)).toBe(
      false,
    );
  });

  it("indexes only recent weekly archive dates", () => {
    const now = new Date("2026-08-17T00:00:00Z");
    const current = isoYearWeek(now);
    const slug = `${current.year}-w${String(current.week).padStart(2, "0")}`;
    expect(isIndexableWeeklyArchive(slug, now)).toBe(true);
    expect(isIndexableWeeklyArchive("2024-w01", now)).toBe(false);
    expect(isIndexableWeeklyArchive("bad", now)).toBe(false);
  });
});
