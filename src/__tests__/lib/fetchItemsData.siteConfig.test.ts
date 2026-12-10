import { beforeEach, describe, expect, it, vi } from "vitest";

const overlapsCalls: unknown[][] = [];

function createThenableResult(result: { data: unknown; error: unknown }) {
  const builder: Record<string, unknown> = {};
  const methods = [
    "select",
    "eq",
    "not",
    "in",
    "or",
    "order",
    "range",
    "limit",
  ] as const;
  for (const method of methods) {
    builder[method] = vi.fn(() => builder);
  }
  builder.overlaps = (...args: unknown[]) => {
    overlapsCalls.push(args);
    return builder;
  };
  builder.then = (resolve: (v: unknown) => unknown) =>
    Promise.resolve(result).then(resolve);
  return builder;
}

const from = vi.fn((table: string) => {
  if (table === "vw_posted_dmm_genres") {
    return createThenableResult({
      data: [{ genre: "巨乳" }, { genre: "人妻・主婦" }],
      error: null,
    });
  }
  if (table === "vw_posted_dmm_makers" || table === "vw_posted_dmm_series") {
    return createThenableResult({ data: [], error: null });
  }
  if (table === "mst_actress" || table === "mst_director") {
    return createThenableResult({ data: [], error: null });
  }
  if (table === "vw_posted_dmm_items") {
    // select() 引数で返す内容を切り替える
    const builder: Record<string, unknown> = {};
    let mode: "maker" | "series" | "actress" | "director" | "items" = "items";
    builder.select = vi.fn((cols: string) => {
      if (cols === "maker") mode = "maker";
      else if (cols === "series") mode = "series";
      else if (cols === "actress") mode = "actress";
      else if (cols === "director") mode = "director";
      else mode = "items";
      return builder;
    });
    for (const method of ["eq", "not", "in", "or", "order", "limit"] as const) {
      builder[method] = vi.fn(() => builder);
    }
    builder.overlaps = (...args: unknown[]) => {
      overlapsCalls.push(args);
      return builder;
    };
    builder.range = vi.fn(() =>
      Promise.resolve({
        data: [{ content_id: "abc", genres: ["巨乳"] }],
        error: null,
      }),
    );
    builder.then = (resolve: (v: unknown) => unknown) => {
      if (mode === "maker") {
        return Promise.resolve({
          data: [{ maker: "SOD" }, { maker: "SOD" }, { maker: "プレステージ" }],
          error: null,
        }).then(resolve);
      }
      if (mode === "series") {
        return Promise.resolve({
          data: [{ series: "シリーズB" }, { series: "シリーズA" }],
          error: null,
        }).then(resolve);
      }
      if (mode === "actress") {
        return Promise.resolve({
          data: [
            { actress: ["AIKA", "橋本ありな"] },
            { actress: '[{"id":1,"name":"AIKA"},{"id":2,"name":"三上悠亜"}]' },
            { actress: "," },
          ],
          error: null,
        }).then(resolve);
      }
      if (mode === "director") {
        return Promise.resolve({
          data: [
            { director: ["監督A"] },
            { director: '[{"name":"監督B"},{"name":"監督A"}]' },
            { director: "-" },
          ],
          error: null,
        }).then(resolve);
      }
      return Promise.resolve({
        data: [{ content_id: "abc", genres: ["巨乳"] }],
        error: null,
      }).then(resolve);
    };
    return builder;
  }
  return createThenableResult({ data: [], error: null });
});

vi.mock("@/lib/supabaseServer", () => ({
  supabaseServer: { from: (...args: unknown[]) => from(...args) },
}));

vi.mock("@/lib/dmmAffiliate", () => ({
  withAffiliateUrlsList: (items: unknown[]) => items,
}));

describe("fetchItemsFromDb site defaults", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.unstubAllEnvs();
    overlapsCalls.length = 0;
    delete process.env.NEXT_PHASE;
  });

  it("always overlaps with site defaultGenreNames even when request genres empty", async () => {
    const { fetchItemsFromDb } = await import("@/lib/fetchItemsData");
    const result = await fetchItemsFromDb("digital_videoa", {
      genres: [],
      limit: 30,
      page: 1,
    });

    expect(overlapsCalls.length).toBeGreaterThanOrEqual(1);
    for (const args of overlapsCalls) {
      expect(args).toEqual(["genres", ["巨乳"]]);
    }
    expect(result.items).toHaveLength(1);
  });

  it("scopes maker/series/actress/director facets to site default genres", async () => {
    const { fetchItemsFromDb } = await import("@/lib/fetchItemsData");
    const result = await fetchItemsFromDb("digital_videoa", {
      genres: [],
      limit: 30,
      page: 1,
    });

    expect(result.makers).toEqual(["SOD", "プレステージ"]);
    expect(result.series).toEqual(["シリーズA", "シリーズB"]);
    expect(result.actresses).toEqual(["AIKA", "橋本ありな", "三上悠亜"]);
    expect(result.directors).toEqual(["監督A", "監督B"]);
    expect(result.actresses.every((name) => name.length > 1)).toBe(true);
    expect(result.directors.every((name) => name.length > 1)).toBe(true);
    expect(from).not.toHaveBeenCalledWith("vw_posted_dmm_makers");
    expect(from).not.toHaveBeenCalledWith("vw_posted_dmm_series");
    expect(from).not.toHaveBeenCalledWith("mst_actress");
    expect(from).not.toHaveBeenCalledWith("mst_director");
    expect(
      overlapsCalls.filter((args) => args[0] === "genres").length,
    ).toBeGreaterThanOrEqual(5);
  });

  it("skips facet queries during production build by default", async () => {
    process.env.NEXT_PHASE = "phase-production-build";
    const { fetchItemsFromDb } = await import("@/lib/fetchItemsData");
    const result = await fetchItemsFromDb("digital_videoa", {
      genres: [],
      limit: 30,
      page: 1,
    });

    expect(result.items).toHaveLength(1);
    expect(result.makers).toEqual([]);
    expect(result.series).toEqual([]);
    expect(result.actresses).toEqual([]);
    expect(result.directors).toEqual([]);
    expect(result.genres).toEqual([]);
    expect(from).not.toHaveBeenCalledWith("vw_posted_dmm_genres");
    expect(from).toHaveBeenCalledWith("vw_posted_dmm_items");
  });

  it("fetches facets when includeFacets is true even during production build", async () => {
    process.env.NEXT_PHASE = "phase-production-build";
    const { fetchItemsFromDb } = await import("@/lib/fetchItemsData");
    const result = await fetchItemsFromDb("digital_videoa", {
      genres: [],
      limit: 30,
      page: 1,
      includeFacets: true,
    });

    expect(result.makers).toEqual(["SOD", "プレステージ"]);
    expect(from).toHaveBeenCalledWith("vw_posted_dmm_genres");
  });

  it("rejects floors not enabled for the site", async () => {
    const { fetchItemsFromDb } = await import("@/lib/fetchItemsData");
    await expect(
      fetchItemsFromDb("ebook_comic", { limit: 10 }),
    ).rejects.toThrow(/not enabled/);
  });

  it("overlaps OR genres for hololive-doujin via vw_posted_dmm_items", async () => {
    vi.stubEnv("SITE_ID", "hololive-doujin");
    vi.stubEnv("NEXT_PUBLIC_SITE_ID", "hololive-doujin");
    const { fetchItemsFromDb } = await import("@/lib/fetchItemsData");
    await fetchItemsFromDb("doujin_digital_doujin", {
      genres: [],
      limit: 30,
      page: 1,
      includeFacets: false,
    });

    expect(from).toHaveBeenCalledWith("vw_posted_dmm_items");
    expect(overlapsCalls[0]).toEqual(["genres", ["ホロライブ", "VTuber"]]);
  });
});
