import { afterEach, describe, expect, it, vi } from "vitest";
import {
  fetchActressWorkCounts,
  fetchAllRows,
  fetchWeeklyGenreIds,
  fetchWeeklyRankingContentIds,
  normalizePathname,
  selectIndexableEntries,
  shouldRetainCategoryEntry,
  INDEXING_POLICY,
} from "../../../scripts/indexingPolicy.js";
import { isoYearWeek } from "@/lib/seo/isoWeek";

function pagedClient(pagesByTable: Record<string, unknown[][]>) {
  const calls: Record<string, number> = {};
  return {
    from(table: string) {
      const builder: {
        select: () => typeof builder;
        not: () => typeof builder;
        range: (from: number, to: number) => Promise<{ data: unknown[]; error: null }>;
      } = {
        select: () => builder,
        not: () => builder,
        range: async () => {
          const pageIndex = calls[table] ?? 0;
          calls[table] = pageIndex + 1;
          const pages = pagesByTable[table] ?? [[]];
          return { data: (pages[pageIndex] ?? []) as unknown[], error: null };
        },
      };
      return builder;
    },
  };
}

describe("fetchAllRows", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("returns an empty list when the first page is empty", async () => {
    const rows = await fetchAllRows(() => ({
      range: async () => ({ data: [], error: null }),
    }));
    expect(rows).toEqual([]);
  });

  it("stops when a page is smaller than pageSize", async () => {
    const range = vi
      .fn()
      .mockResolvedValueOnce({ data: [{ id: 1 }, { id: 2 }], error: null });
    const rows = await fetchAllRows(() => ({ range }), { pageSize: 3 });
    expect(rows).toEqual([{ id: 1 }, { id: 2 }]);
    expect(range).toHaveBeenCalledTimes(1);
    expect(range).toHaveBeenCalledWith(0, 2);
  });

  it("pages until a short page", async () => {
    const range = vi
      .fn()
      .mockResolvedValueOnce({ data: [{ id: 1 }, { id: 2 }], error: null })
      .mockResolvedValueOnce({ data: [{ id: 3 }], error: null });
    const rows = await fetchAllRows(() => ({ range }), { pageSize: 2 });
    expect(rows.map((row: { id: number }) => row.id)).toEqual([1, 2, 3]);
    expect(range).toHaveBeenNthCalledWith(1, 0, 1);
    expect(range).toHaveBeenNthCalledWith(2, 2, 3);
  });

  it("rebuilds the query for each page", async () => {
    const builders: Array<{ range: ReturnType<typeof vi.fn> }> = [];
    const rows = await fetchAllRows(
      () => {
        const range = vi.fn().mockImplementation(async () => {
          if (builders.length === 1) {
            return { data: [{ id: 1 }, { id: 2 }], error: null };
          }
          return { data: [{ id: 3 }], error: null };
        });
        const builder = { range };
        builders.push(builder);
        return builder;
      },
      { pageSize: 2 },
    );
    expect(rows).toHaveLength(3);
    expect(builders).toHaveLength(2);
  });

  it("stops at maxRows even if pages stay full", async () => {
    const range = vi.fn().mockResolvedValue({ data: [{ id: 1 }, { id: 2 }], error: null });
    const rows = await fetchAllRows(() => ({ range }), { pageSize: 2, maxRows: 4 });
    expect(rows).toHaveLength(4);
    expect(range).toHaveBeenCalledTimes(2);
  });

  it("throws query errors", async () => {
    await expect(
      fetchAllRows(() => ({
        range: async () => ({ data: null, error: { message: "fail" } }),
      })),
    ).rejects.toEqual({ message: "fail" });
  });

  it("logs a label when provided", async () => {
    const log = vi.spyOn(console, "log").mockImplementation(() => {});
    await fetchAllRows(
      () => ({ range: async () => ({ data: [{ id: 1 }], error: null }) }),
      { label: "videoa items" },
    );
    expect(log).toHaveBeenCalledWith(expect.stringContaining("videoa items"));
  });
});

describe("paged indexingPolicy fetches", () => {
  it("fetchWeeklyRankingContentIds pages and keeps recent ids", async () => {
    const current = isoYearWeek(new Date());
    const supabase = pagedClient({
      dmm_weekly_rankings: [
        [
          { content_id: "new", year: current.year, week: current.week },
          { content_id: "old", year: 2020, week: 1 },
        ],
      ],
    });
    const ids = await fetchWeeklyRankingContentIds(supabase);
    expect(ids).toEqual(new Set(["new"]));
  });

  it("fetchWeeklyRankingContentIds returns empty on error", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const supabase = {
      from: () => ({
        select: () => ({
          range: async () => ({ data: null, error: { message: "fail" } }),
        }),
      }),
    };
    await expect(fetchWeeklyRankingContentIds(supabase)).resolves.toEqual(new Set());
    expect(error).toHaveBeenCalled();
  });

  it("fetchActressWorkCounts pages and aggregates ids", async () => {
    const supabase = pagedClient({
      vw_posted_dmm_items: [[{ actress_ids: "1,2" }, { actress_ids: "1" }]],
    });
    const counts = await fetchActressWorkCounts(supabase);
    expect(counts.get("1")).toBe(2);
    expect(counts.get("2")).toBe(1);
  });

  it("fetchActressWorkCounts returns empty on error", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const supabase = {
      from: () => ({
        select: () => ({
          not: () => ({
            range: async () => ({ data: null, error: { message: "fail" } }),
          }),
        }),
      }),
    };
    await expect(fetchActressWorkCounts(supabase)).resolves.toEqual(new Map());
    expect(error).toHaveBeenCalled();
  });

  it("fetchWeeklyGenreIds pages and keeps recent genre ids", async () => {
    const current = isoYearWeek(new Date());
    const supabase = pagedClient({
      dmm_weekly_genre_rankings: [
        [
          { genre_id: 10, year: current.year, week: current.week },
          { genre_id: 99, year: 2020, week: 1 },
        ],
      ],
    });
    const ids = await fetchWeeklyGenreIds(supabase);
    expect(ids).toEqual(new Set([10]));
  });

  it("fetchWeeklyGenreIds returns empty on error", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const supabase = {
      from: () => ({
        select: () => ({
          range: async () => ({ data: null, error: { message: "fail" } }),
        }),
      }),
    };
    await expect(fetchWeeklyGenreIds(supabase)).resolves.toEqual(new Set());
    expect(error).toHaveBeenCalled();
  });
});

describe("shouldRetainCategoryEntry", () => {
  it("requires actress quality even when GSC-kept", () => {
    expect(
      shouldRetainCategoryEntry({
        filetype: "actress",
        keep: true,
        indexable: false,
      }),
    ).toBe(false);
    expect(
      shouldRetainCategoryEntry({
        filetype: "actress",
        keep: false,
        indexable: true,
      }),
    ).toBe(true);
  });

  it("keeps products when GSC-kept even if signals fail", () => {
    expect(
      shouldRetainCategoryEntry({
        filetype: "videoa",
        keep: true,
        indexable: false,
      }),
    ).toBe(true);
    expect(
      shouldRetainCategoryEntry({
        filetype: "videoa",
        keep: false,
        indexable: false,
      }),
    ).toBe(false);
  });

  it("caps actress allowlist size in policy", () => {
    expect(INDEXING_POLICY.MAX_ACTRESS_URLS).toBe(80);
    expect(INDEXING_POLICY.MIN_ACTRESS_WORK_COUNT).toBe(15);
    expect(INDEXING_POLICY.MIN_ACTRESS_AI_CHARS).toBe(200);
  });
});

describe("selectIndexableEntries", () => {
  it("normalizes pathnames", () => {
    expect(normalizePathname("/videoa/")).toBe("/videoa");
  });

  it("keeps indexed paths and caps discovery", () => {
    const selected = selectIndexableEntries(
      [
        { path: "/kept", score: 1 },
        { path: "/a", score: 10 },
        { path: "/b", score: 8 },
        { path: "/c", score: 3 },
      ],
      ["/kept"],
      2,
    );
    expect(selected.filter((entry) => entry.keep).map((entry) => entry.path)).toEqual([
      "/kept",
    ]);
    expect(selected.filter((entry) => !entry.keep).map((entry) => entry.path)).toEqual([
      "/a",
      "/b",
    ]);
  });

  it("dedupes kept paths", () => {
    const selected = selectIndexableEntries(
      [
        { path: "/kept/", score: 1, keep: true },
        { path: "/kept", score: 2 },
      ],
      ["/kept"],
      50,
    );
    expect(selected).toHaveLength(1);
    expect(selected[0].path).toBe("/kept");
  });

  it("always includes hub paths marked keep even with zero discovery slots", () => {
    const selected = selectIndexableEntries(
      [
        { path: "/ranking", score: 0, keep: true },
        { path: "/videoa/hot", score: 99999 },
      ],
      [],
      0,
    );
    expect(selected.map((entry) => entry.path)).toEqual(["/ranking"]);
  });
});
