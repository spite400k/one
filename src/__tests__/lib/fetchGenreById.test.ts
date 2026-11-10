import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { chainable, mockFrom, mockRpc, mockStorageFrom } from "@/__tests__/helpers/supabaseRouteMock";

vi.mock("@/lib/supabaseServer", () => ({
  supabaseServer: {
    from: (...args: unknown[]) => mockFrom(...args),
    rpc: (...args: unknown[]) => mockRpc(...args),
    storage: { from: (...args: unknown[]) => mockStorageFrom(...args) },
  },
}));

import { fetchGenreById } from "@/lib/fetchGenreById";

describe("fetchGenreById", () => {
  beforeEach(() => vi.clearAllMocks());
  afterEach(() => vi.restoreAllMocks());

  it("returns genre on success", async () => {
    mockFrom.mockReturnValueOnce(
      chainable({
        data: { genre_id: 1, genres_name: "G", genre_ruby: null },
        error: null,
      }),
    );
    const genre = await fetchGenreById("1");
    expect(genre?.genres_name).toBe("G");
    expect(genre?.genre_id).toBe(1);
  });

  it("returns null on failure", async () => {
    mockFrom.mockReturnValueOnce(
      chainable({ data: null, error: { message: "not found", code: "PGRST116" } }),
    );
    expect(await fetchGenreById("missing")).toBeNull();
  });

  it("returns null for empty genreId", async () => {
    expect(await fetchGenreById("")).toBeNull();
    expect(mockFrom).not.toHaveBeenCalled();
  });
});
