import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { chainable, mockFrom, mockRpc, mockStorageFrom } from "@/__tests__/helpers/supabaseRouteMock";

vi.mock("@/lib/supabaseServer", () => ({
  supabaseServer: {
    from: (...args: unknown[]) => mockFrom(...args),
    rpc: (...args: unknown[]) => mockRpc(...args),
    storage: { from: (...args: unknown[]) => mockStorageFrom(...args) },
  },
}));

import { fetchGenreItems, fetchGenreItemsSafe } from "@/lib/genre/fetchGenreItems";

describe("fetchGenreItems", () => {
  beforeEach(() => vi.clearAllMocks());
  afterEach(() => vi.restoreAllMocks());

  it("returns items on success", async () => {
    mockFrom.mockReturnValueOnce(
      chainable({
        data: [{ content_id: "abc", title: "t" }],
        error: null,
      }),
    );
    const result = await fetchGenreItems("1", "digital", "videoa");
    expect(result).toEqual({
      genreId: "1",
      items: [{ content_id: "abc", title: "t" }],
    });
  });

  it("throws on invalid params", async () => {
    await expect(fetchGenreItems("", "digital", "videoa")).rejects.toThrow();
  });

  it("throws on db error", async () => {
    mockFrom.mockReturnValueOnce(chainable({ data: null, error: { message: "db" } }));
    await expect(fetchGenreItems("1", "digital", "videoa")).rejects.toEqual({
      message: "db",
    });
  });
});

describe("fetchGenreItemsSafe", () => {
  beforeEach(() => vi.clearAllMocks());
  afterEach(() => vi.restoreAllMocks());

  it("returns empty items on db error", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    mockFrom.mockReturnValueOnce(chainable({ data: null, error: { message: "db" } }));
    expect(await fetchGenreItemsSafe("1", "digital", "videoa")).toEqual({
      genreId: "1",
      items: [],
    });
    expect(errorSpy).toHaveBeenCalled();
  });
});
