import { describe, expect, it } from "vitest";
import {
  buildAnalyticsSummaryMarkdown,
  computeBreakdownDeltas,
  computeTotalsDelta,
  defaultSnapshotDate,
  detectSignals,
  getPreferredSnapshotPair,
  hasFlag,
  historyPathForSite,
  listFetchableWatchSites,
  listWatchSitesMissingProjectId,
  mapAggregateRows,
  normalizeAggregateRow,
  parseArg,
  parseWatchSites,
  pctChange,
  toNum,
  upsertHistorySnapshot,
  windowStartDate,
} from "../../../scripts/analytics/lib/webAnalytics.mjs";

describe("parseArg / hasFlag", () => {
  it("reads values and flags; last occurrence wins", () => {
    const argv = [
      "--repo",
      "/tmp",
      "--append",
      "--window-days",
      "7",
      "--fixture",
      "a.json",
      "--fixture",
      "b.json",
    ];
    expect(parseArg("--repo", argv)).toBe("/tmp");
    expect(parseArg("--fixture", argv)).toBe("b.json");
    expect(parseArg("--missing", argv)).toBeNull();
    expect(hasFlag("--append", argv)).toBe(true);
    expect(hasFlag("--dry-run", argv)).toBe(false);
  });
});

describe("windowStartDate / defaultSnapshotDate", () => {
  it("computes inclusive windows", () => {
    expect(windowStartDate("2026-09-27", 1)).toBe("2026-09-27");
    expect(windowStartDate("2026-09-27", 7)).toBe("2026-09-21");
  });

  it("rejects invalid dates", () => {
    expect(() => windowStartDate("not-a-date", 7)).toThrow(/Invalid endDate/);
  });

  it("formats UTC date", () => {
    expect(defaultSnapshotDate(new Date("2026-09-28T03:00:00.000Z"))).toBe(
      "2026-09-28",
    );
  });
});

describe("normalizeAggregateRow / mapAggregateRows", () => {
  it("maps day rows from timestamp", () => {
    expect(
      normalizeAggregateRow(
        { timestamp: "2026-09-21T00:00:00.000Z", pageviews: 10, visitors: 8 },
        "day",
      ),
    ).toEqual({ key: "2026-09-21", pageviews: 10, visitors: 8 });
  });

  it("maps dimension rows and drops Others", () => {
    const rows = mapAggregateRows(
      [
        { requestPath: "/a", pageviews: 5, visitors: 4 },
        { requestPath: "Others", pageviews: 99, visitors: 1 },
        { requestPath: "/b", pageviews: 20, visitors: 10 },
        null,
      ] as never[],
      "requestPath",
      10,
    );
    expect(rows.map((r) => r.key)).toEqual(["/b", "/a"]);
  });

  it("handles empty input", () => {
    expect(mapAggregateRows(undefined as never, "country")).toEqual([]);
    expect(normalizeAggregateRow(null as never, "country")).toEqual({
      key: "",
      pageviews: 0,
      visitors: 0,
    });
  });
});

describe("toNum / pctChange", () => {
  it("coerces and computes percent change", () => {
    expect(toNum("12")).toBe(12);
    expect(toNum("x")).toBe(0);
    expect(pctChange(100, 150)).toBe(50);
    expect(pctChange(0, 0)).toBe(0);
    expect(pctChange(0, 10)).toBeNull();
  });
});

describe("parseWatchSites / historyPathForSite", () => {
  it("parses enabled sites and separates missing project ids", () => {
    const config = parseWatchSites({
      sites: [
        { id: "b", vercelProjectId: "prj_b", enabled: true, priority: 2 },
        { id: "a", vercelProjectId: "", enabled: true, priority: 1 },
        { id: "off", vercelProjectId: "prj_x", enabled: false },
        { id: "  " },
      ],
    });
    expect(config.sites.map((s) => s.id)).toEqual(["a", "b", "off"]);
    expect(listFetchableWatchSites(config).map((s) => s.id)).toEqual(["b"]);
    expect(listWatchSitesMissingProjectId(config).map((s) => s.id)).toEqual([
      "a",
    ]);
  });

  it("builds per-site and legacy history paths", () => {
    expect(historyPathForSite("/repo", "kyonyu-av")).toBe(
      "/repo/data/analytics/sites/kyonyu-av/history.json",
    );
    expect(historyPathForSite("/repo", "")).toBe(
      "/repo/data/analytics/history.json",
    );
  });
});

describe("upsertHistorySnapshot / getPreferredSnapshotPair", () => {
  it("upserts by date+windowDays+source+siteId and pairs prefer window", () => {
    let history: object[] = [];
    history = upsertHistorySnapshot(history, {
      date: "2026-09-20",
      windowDays: 7,
      source: "vercel-web-analytics",
      siteId: "kyonyu-av",
      totals: { pageviews: 1, visitors: 1 },
    });
    history = upsertHistorySnapshot(history, {
      date: "2026-09-27",
      windowDays: 7,
      source: "vercel-web-analytics",
      siteId: "kyonyu-av",
      totals: { pageviews: 2, visitors: 2 },
    });
    history = upsertHistorySnapshot(history, {
      date: "2026-09-27",
      windowDays: 7,
      source: "vercel-web-analytics",
      siteId: "kyonyu-av",
      totals: { pageviews: 3, visitors: 3 },
    });
    history = upsertHistorySnapshot(history, {
      date: "2026-09-27",
      windowDays: 7,
      source: "vercel-web-analytics",
      siteId: "jukujo-av",
      totals: { pageviews: 9, visitors: 9 },
    });
    expect(history).toHaveLength(3);
    const kyonyuLatest = history.find(
      (h) =>
        (h as { siteId?: string; date?: string }).siteId === "kyonyu-av" &&
        (h as { date?: string }).date === "2026-09-27",
    ) as { totals: { pageviews: number } };
    expect(kyonyuLatest.totals.pageviews).toBe(3);

    const pair = getPreferredSnapshotPair(history, {
      preferWindowDays: 7,
      siteId: "kyonyu-av",
    });
    expect(pair.current?.date).toBe("2026-09-27");
    expect(pair.previous?.date).toBe("2026-09-20");
    expect(pair.usedWindowDays).toBe(7);
    expect((pair.current as { siteId?: string }).siteId).toBe("kyonyu-av");
  });

  it("returns single snapshot when only one exists", () => {
    const pair = getPreferredSnapshotPair(
      [{ date: "2026-09-27", windowDays: 7, totals: { pageviews: 1 } }],
      { preferWindowDays: 7 },
    );
    expect(pair.previous).toBeNull();
    expect(pair.current?.date).toBe("2026-09-27");
  });

  it("falls back when preferred window missing", () => {
    const pair = getPreferredSnapshotPair(
      [
        { date: "2026-09-20", windowDays: 1, totals: { pageviews: 1 } },
        { date: "2026-09-27", windowDays: 1, totals: { pageviews: 2 } },
      ],
      { preferWindowDays: 7 },
    );
    expect(pair.usedWindowDays).toBe(1);
    expect(pair.current?.date).toBe("2026-09-27");
  });
});

describe("computeTotalsDelta / computeBreakdownDeltas", () => {
  const previous = {
    totals: { pageviews: 100, visitors: 80 },
    topPaths: [
      { key: "/", pageviews: 50, visitors: 40 },
      { key: "/old", pageviews: 20, visitors: 15 },
    ],
  };
  const current = {
    totals: { pageviews: 150, visitors: 90 },
    topPaths: [
      { key: "/", pageviews: 80, visitors: 60 },
      { key: "/new", pageviews: 30, visitors: 20 },
    ],
  };

  it("computes totals delta", () => {
    const d = computeTotalsDelta(current, previous);
    expect(d.pageviews.delta).toBe(50);
    expect(d.pageviews.pct).toBe(50);
    expect(d.visitors.delta).toBe(10);
  });

  it("detects path movers including dropouts", () => {
    const deltas = computeBreakdownDeltas(current, previous, "topPaths", {
      minDelta: 5,
      limit: 10,
    });
    const keys = deltas.map((d) => d.key);
    expect(keys).toContain("/");
    expect(keys).toContain("/old");
    expect(keys).toContain("/new");
  });
});

describe("detectSignals / buildAnalyticsSummaryMarkdown", () => {
  it("flags large drops and low JP share", () => {
    const signals = detectSignals(
      {
        totals: { pageviews: 100, visitors: 40 },
        topCountries: [
          { key: "CN", pageviews: 80, visitors: 30 },
          { key: "JP", pageviews: 5, visitors: 3 },
        ],
      },
      { totals: { pageviews: 200, visitors: 100 } },
    );
    expect(signals.some((s) => s.includes("減少"))).toBe(true);
    expect(signals.some((s) => s.includes("JP"))).toBe(true);
  });

  it("flags zero traffic", () => {
    const signals = detectSignals(
      { totals: { pageviews: 0, visitors: 0 }, topCountries: [] },
      null,
    );
    expect(signals[0]).toMatch(/0/);
  });

  it("builds markdown for empty and populated history", () => {
    const empty = buildAnalyticsSummaryMarkdown({
      current: null,
      previous: null,
      today: "2026-09-28",
      usedWindowDays: 7,
    });
    expect(empty).toContain("スナップショットがまだありません");

    const md = buildAnalyticsSummaryMarkdown({
      current: {
        date: "2026-09-27",
        startDate: "2026-09-21",
        endDate: "2026-09-27",
        windowDays: 7,
        source: "fixture",
        totals: { pageviews: 100, visitors: 80 },
        topPaths: [{ key: "/", pageviews: 50, visitors: 40 }],
        topReferrers: [{ key: "www.google.com", pageviews: 30, visitors: 25 }],
        topCountries: [{ key: "JP", pageviews: 90, visitors: 70 }],
        topDevices: [{ key: "mobile", pageviews: 60, visitors: 50 }],
      },
      previous: {
        date: "2026-09-20",
        windowDays: 7,
        totals: { pageviews: 80, visitors: 70 },
        topPaths: [{ key: "/", pageviews: 40, visitors: 35 }],
      },
      totalsDelta: computeTotalsDelta(
        { totals: { pageviews: 100, visitors: 80 } },
        { totals: { pageviews: 80, visitors: 70 } },
      ),
      pathDeltas: [
        {
          key: "/",
          pageviews: { from: 40, to: 50, delta: 10 },
          visitors: { from: 35, to: 40, delta: 5 },
        },
      ],
      referrerDeltas: [
        {
          key: "www.google.com",
          pageviews: { from: 20, to: 30, delta: 10 },
          visitors: { from: 15, to: 25, delta: 10 },
        },
      ],
      signals: [],
      today: "2026-09-28",
      usedWindowDays: 7,
    });
    expect(md).toContain("Top paths");
    expect(md).toContain("`/`");
    expect(md).toContain("特記事項なし");
    expect(md).toContain("Referrer movers");

    const withSite = buildAnalyticsSummaryMarkdown({
      current: {
        date: "2026-09-27",
        windowDays: 7,
        siteId: "kyonyu-av",
        projectId: "prj_x",
        totals: { pageviews: 1, visitors: 1 },
      },
      previous: null,
      today: "2026-09-28",
      usedWindowDays: 7,
      siteId: "kyonyu-av",
    });
    expect(withSite).toContain("kyonyu-av");
    expect(withSite).toContain("prj_x");
  });
});
