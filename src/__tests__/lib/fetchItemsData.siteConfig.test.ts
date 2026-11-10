import { beforeEach, describe, expect, it, vi } from "vitest";

const overlaps = vi.fn();

function createFacetBuilder() {
  const builder: Record<string, unknown> = {};
  builder.select = vi.fn(() => builder);
  builder.eq = vi.fn(() => builder);
  // thenable for Promise.all
  builder.then = (resolve: (v: unknown) => unknown) =>
    Promise.resolve({ data: [], error: null }).then(resolve);
  return builder;
}

function createItemsBuilder() {
  const builder: Record<string, unknown> = {};
  builder.select = vi.fn(() => builder);
  builder.eq = vi.fn(() => builder);
  builder.overlaps = (...args: unknown[]) => {
    overlaps(...args);
    return builder;
  };
  builder.in = vi.fn(() => builder);
  builder.or = vi.fn(() => builder);
  builder.order = vi.fn(() => builder);
  builder.range = vi.fn(() =>
    Promise.resolve({
      data: [{ content_id: "abc", genres: ["巨乳"] }],
      error: null,
    }),
  );
  return builder;
}

function createNameBuilder() {
  const builder: Record<string, unknown> = {};
  builder.select = vi.fn(() => builder);
  builder.order = vi.fn(() =>
    Promise.resolve({ data: [], error: null }),
  );
  return builder;
}

const from = vi.fn((table: string) => {
  if (table === "vw_posted_dmm_items") return createItemsBuilder();
  if (table === "mst_actress" || table === "mst_director") {
    return createNameBuilder();
  }
  return createFacetBuilder();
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
  });

  it("always overlaps with site defaultGenreNames even when request genres empty", async () => {
    const { fetchItemsFromDb } = await import("@/lib/fetchItemsData");
    const result = await fetchItemsFromDb("digital_videoa", {
      genres: [],
      limit: 30,
      page: 1,
    });

    expect(overlaps).toHaveBeenCalledWith("genres", ["巨乳"]);
    expect(result.items).toHaveLength(1);
  });

  it("rejects floors not enabled for the site", async () => {
    const { fetchItemsFromDb } = await import("@/lib/fetchItemsData");
    await expect(
      fetchItemsFromDb("ebook_comic", { limit: 10 }),
    ).rejects.toThrow(/not enabled/);
  });
});
