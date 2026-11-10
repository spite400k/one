import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchGenres } from "@/lib/fetchGenres";

describe("fetchGenres", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("fetches and maps genres result", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: () =>
          Promise.resolve({
            Genres: [{ content_id: "g1" }],
            genres: ["genre"],
            hasMore: false,
          }),
      }),
    );

    const result = await fetchGenres("comic");
    expect(result.Genres).toHaveLength(1);
    expect(result.hasMore).toBe(false);
  });

  it("throws when response is not ok", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false }));
    await expect(fetchGenres("comic")).rejects.toThrow("Failed to fetch");
  });
});
