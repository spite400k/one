import { describe, expect, it } from "vitest";
import {
  buildAffiliateClickDailyChartData,
  normalizeDailyTrendRow,
  type AffiliateClickDailyRow,
} from "@/lib/ranking/affiliateClickRankingShared";

describe("affiliateClickDailyTrend builder", () => {
  it("normalizeDailyTrendRow slices date and coerces count", () => {
    expect(
      normalizeDailyTrendRow({
        day: "2026-09-01T00:00:00+09:00",
        content_id: "c1",
        title: "Title",
        click_count: "3",
      }),
    ).toEqual({
      day: "2026-09-01",
      content_id: "c1",
      title: "Title",
      click_count: 3,
    });
  });

  it("buildAffiliateClickDailyChartData pivots and zero-fills", () => {
    const rows: AffiliateClickDailyRow[] = [
      { day: "2026-09-01", content_id: "a", title: "A", click_count: 2 },
      { day: "2026-09-02", content_id: "a", title: "A", click_count: 0 },
      { day: "2026-09-01", content_id: "b", title: "B", click_count: 5 },
      // b missing on 09-02 → 0
    ];

    const { series, points } = buildAffiliateClickDailyChartData(rows);
    expect(series).toEqual([
      { content_id: "a", title: "A" },
      { content_id: "b", title: "B" },
    ]);
    expect(points).toEqual([
      { day: "2026-09-01", a: 2, b: 5 },
      { day: "2026-09-02", a: 0, b: 0 },
    ]);
  });

  it("returns empty for no rows", () => {
    expect(buildAffiliateClickDailyChartData([])).toEqual({
      series: [],
      points: [],
    });
  });
});
