import { describe, expect, it } from "vitest";
import { buildActressProfileH1 } from "@/lib/seo/buildActressProfileH1";
import { buildActressSitemapEntries } from "@/lib/seo/buildActressSitemapEntries";
import { INDEXING_POLICY } from "@/lib/seo/indexingPolicy";

const LONG_AI = "あ".repeat(INDEXING_POLICY.MIN_ACTRESS_AI_CHARS);

describe("buildActressProfileH1", () => {
  it("includes Japanese query keywords with work count and sample CTA when thick", () => {
    expect(buildActressProfileH1("三上悠亜", 42)).toBe(
      "三上悠亜のAV出演動画・作品一覧（42本）｜サンプル比較",
    );
  });

  it("omits sample CTA on thin pages", () => {
    expect(buildActressProfileH1("里海ゆうひ", 1)).toBe(
      "里海ゆうひのAV出演動画・作品一覧（1本）",
    );
  });

  it("falls back when work count is zero", () => {
    expect(buildActressProfileH1("橋本ありな")).toBe(
      "橋本ありなのAV出演動画・作品一覧・プロフィール",
    );
  });

  it("handles empty name", () => {
    expect(buildActressProfileH1("")).toBe("女優のAV出演動画・作品一覧");
  });
});

describe("buildActressSitemapEntries", () => {
  it("builds absolute actress URLs", () => {
    const entries = buildActressSitemapEntries(
      [
        { actress_id: 1101001, updated_at: "2026-06-01T00:00:00.000Z" },
        { actress_id: "abc" },
      ],
      { siteUrl: "https://www.fanzaportal.com" },
    );

    expect(entries).toHaveLength(2);
    expect(entries[0].url).toBe("https://www.fanzaportal.com/actress/1101001");
    expect(entries[0].lastModified.toISOString()).toBe("2026-06-01T00:00:00.000Z");
    expect(entries[1].url).toBe("https://www.fanzaportal.com/actress/abc");
    expect(entries[1].changeFrequency).toBe("weekly");
    expect(entries[1].priority).toBe(0.7);
  });

  it("excludes actresses without AI or enough works", () => {
    const entries = buildActressSitemapEntries(
      [
        { actress_id: 1, ai_summary: LONG_AI },
        { actress_id: 2, ai_summary: LONG_AI },
        { actress_id: 3, ai_appeal: "魅力" },
        { actress_id: 4 },
      ],
      {
        siteUrl: "https://www.fanzaportal.com",
        actressWorkCounts: new Map([
          ["1", INDEXING_POLICY.MIN_ACTRESS_WORK_COUNT],
          ["2", 2],
          ["4", 20],
        ]),
      },
    );

    expect(entries.map((e) => e.url)).toEqual([
      "https://www.fanzaportal.com/actress/1",
    ]);
  });
});
