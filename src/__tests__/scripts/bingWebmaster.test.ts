import { describe, expect, it } from "vitest";
import {
  aggregateQueryStatsToGscRows,
  filterStatsByDateRange,
  joinSitePath,
  parseBingDate,
  sumTrafficInRange,
  uniqueWatchwordPages,
} from "../../../scripts/seo/lib/bingWebmaster.mjs";
import { matchWatchwordRows } from "../../../scripts/seo/lib/rankHistory.mjs";

describe("parseBingDate", () => {
  it("parses /Date(ms)/ payloads", () => {
    expect(parseBingDate("/Date(1792886400000+0000)/")).toBe("2026-10-25");
  });

  it("parses YYYY-MM-DD and ISO strings", () => {
    expect(parseBingDate("2026-10-20")).toBe("2026-10-20");
    expect(parseBingDate("2026-10-20T12:00:00Z")).toBe("2026-10-20");
  });
});

describe("filterStatsByDateRange + aggregate", () => {
  const sample = [
    {
      Query: "本郷愛 av",
      Date: "/Date(1792886400000+0000)/",
      Clicks: 1,
      Impressions: 10,
      AvgImpressionPosition: 17,
    },
    {
      Query: "本郷愛 av",
      Date: "2026-10-20",
      Clicks: 0,
      Impressions: 5,
      AvgImpressionPosition: 20,
    },
    {
      Query: "noise",
      Date: "2026-09-01",
      Clicks: 9,
      Impressions: 99,
      AvgImpressionPosition: 1,
    },
  ];

  it("keeps only rows inside the window", () => {
    const filtered = filterStatsByDateRange(sample, "2026-10-20", "2026-10-26");
    expect(filtered).toHaveLength(2);
  });

  it("aggregates to GSC-shaped rows with page key", () => {
    const filtered = filterStatsByDateRange(sample, "2026-10-20", "2026-10-26");
    const rows = aggregateQueryStatsToGscRows(filtered, {
      pageUrl: "https://www.fanzaportal.com/actress/1085397",
    });
    expect(rows).toHaveLength(1);
    expect(rows[0].keys).toEqual([
      "本郷愛 av",
      "https://www.fanzaportal.com/actress/1085397",
    ]);
    expect(rows[0].impressions).toBe(15);
    expect(rows[0].clicks).toBe(1);
    expect(rows[0].position).toBeCloseTo(18, 0);
  });

  it("feeds matchWatchwordRows like GSC", () => {
    const filtered = filterStatsByDateRange(sample, "2026-10-20", "2026-10-26");
    const rows = aggregateQueryStatsToGscRows(filtered, {
      pageUrl: "https://www.fanzaportal.com/actress/1085397",
    });
    const matched = matchWatchwordRows(rows, [
      { keyword: "本郷愛 av", targetPath: "/actress/1085397" },
      { keyword: "missing", targetPath: "/nowhere" },
    ]);
    const hit = matched.find((r) => r.keyword === "本郷愛 av");
    expect(hit?.impressions).toBe(15);
    expect(hit?.position).toBeCloseTo(18, 0);
    expect(matched.find((r) => r.keyword === "missing")?.impressions).toBe(0);
  });
});

describe("joinSitePath / uniqueWatchwordPages / sumTraffic", () => {
  it("joins origin and path", () => {
    expect(joinSitePath("https://www.fanzaportal.com/", "/actress/1")).toBe(
      "https://www.fanzaportal.com/actress/1",
    );
  });

  it("dedupes watchword pages", () => {
    const pages = uniqueWatchwordPages(
      [
        { targetPath: "/actress/1" },
        { targetPath: "/actress/1" },
        { targetPath: "/actress/2" },
      ],
      "https://www.fanzaportal.com/",
    );
    expect(pages).toEqual([
      "https://www.fanzaportal.com/actress/1",
      "https://www.fanzaportal.com/actress/2",
    ]);
  });

  it("sums traffic in range", () => {
    const sum = sumTrafficInRange(
      [
        { Date: "2026-10-20", Clicks: 1, Impressions: 10 },
        { Date: "2026-10-25", Clicks: 2, Impressions: 5 },
        { Date: "2026-09-01", Clicks: 100, Impressions: 100 },
      ],
      "2026-10-20",
      "2026-10-26",
    );
    expect(sum).toEqual({ clicks: 3, impressions: 15, dayCount: 2 });
  });
});
