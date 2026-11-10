import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchItems } from "@/lib/fetchItem";

describe("fetchItems", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("fetches and maps items result", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: () =>
          Promise.resolve({
            items: [{ content_id: "a" }],
            genres: ["g1"],
            makers: ["m1"],
            series: ["s1"],
            actresses: ["a1"],
            directors: ["d1"],
            hasMore: true,
          }),
      }),
    );

    const result = await fetchItems("videoa", { limit: 10, page: 2 });
    expect(result.items).toHaveLength(1);
    expect(result.hasMore).toBe(true);
    expect(result.genres).toEqual(["g1"]);
    expect(fetch).toHaveBeenCalledWith(
      "/api/dmm/items",
      expect.objectContaining({ method: "POST" }),
    );
  });

  it("throws when response is not ok", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false }));
    await expect(fetchItems("videoa")).rejects.toThrow("Failed to fetch");
  });
});
