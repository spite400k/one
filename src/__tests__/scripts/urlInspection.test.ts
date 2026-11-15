import { describe, expect, it } from "vitest";
import {
  buildInspectionSummaryMarkdown,
  mapInspectionResult,
  resolveInspectionUrls,
  toInspectionUrl,
  upsertInspectionSnapshot,
} from "../../../scripts/seo/lib/urlInspection.mjs";

describe("toInspectionUrl / resolveInspectionUrls", () => {
  it("joins paths onto the canonical origin and drops duplicates", () => {
    expect(toInspectionUrl("/comic")).toBe("https://www.fanzaportal.com/comic");
    expect(toInspectionUrl("https://www.fanzaportal.com/new")).toBe(
      "https://www.fanzaportal.com/new",
    );
    expect(
      resolveInspectionUrls([
        "/comic",
        "/comic",
        "https://www.fanzaportal.com/actress",
      ]),
    ).toEqual([
      "https://www.fanzaportal.com/comic",
      "https://www.fanzaportal.com/actress",
    ]);
  });

  it("falls back to the hub pages when the list is empty", () => {
    expect(resolveInspectionUrls([])).toEqual([
      "https://www.fanzaportal.com/",
      "https://www.fanzaportal.com/new",
      "https://www.fanzaportal.com/actress",
    ]);
  });

  it("joins paths onto a genre-site origin", () => {
    expect(
      resolveInspectionUrls(["/", "/new"], "https://kyonyu.vercel.app"),
    ).toEqual([
      "https://kyonyu.vercel.app/",
      "https://kyonyu.vercel.app/new",
    ]);
  });
});


describe("mapInspectionResult", () => {
  it("keeps verdict, coverage, and indexing state", () => {
    const row = mapInspectionResult("https://www.fanzaportal.com/new", {
      inspectionResult: {
        indexStatusResult: {
          verdict: "NEUTRAL",
          coverageState: "Crawled - currently not indexed",
          indexingState: "INDEXING_ALLOWED",
          lastCrawlTime: "2026-09-20T00:00:00Z",
        },
      },
    });
    expect(row.verdict).toBe("NEUTRAL");
    expect(row.coverageState).toBe("Crawled - currently not indexed");
    expect(row.indexingState).toBe("INDEXING_ALLOWED");
    expect(row.error).toBeNull();
  });

  it("records an error without a coverage state", () => {
    const row = mapInspectionResult(
      "https://www.fanzaportal.com/comic",
      null,
      "quota",
    );
    expect(row.coverageState).toBeNull();
    expect(row.error).toBe("quota");
  });
});

describe("upsertInspectionSnapshot", () => {
  it("replaces the same date and sorts by date", () => {
    const first = upsertInspectionSnapshot([], {
      date: "2026-10-12",
      rows: [{ url: "https://www.fanzaportal.com/comic" }],
    });
    const next = upsertInspectionSnapshot(first, {
      date: "2026-10-11",
      rows: [],
    });
    const replaced = upsertInspectionSnapshot(next, {
      date: "2026-10-12",
      rows: [{ url: "https://www.fanzaportal.com/new" }],
    });
    expect(replaced.map((entry) => entry.date)).toEqual([
      "2026-10-11",
      "2026-10-12",
    ]);
    expect(replaced[1].rows[0].url).toBe("https://www.fanzaportal.com/new");
  });
});

describe("buildInspectionSummaryMarkdown", () => {
  it("lists coverage state per path", () => {
    const md = buildInspectionSummaryMarkdown({
      date: "2026-10-12",
      source: "gsc-url-inspection",
      rows: [
        mapInspectionResult("https://www.fanzaportal.com/comic", {
          inspectionResult: {
            indexStatusResult: {
              verdict: "PASS",
              coverageState: "Submitted and indexed",
              indexingState: "INDEXING_ALLOWED",
              lastCrawlTime: "2026-10-01T00:00:00Z",
            },
          },
        }),
      ],
    });
    expect(md).toContain("Submitted and indexed");
    expect(md).toContain("`/comic`");
  });
});
