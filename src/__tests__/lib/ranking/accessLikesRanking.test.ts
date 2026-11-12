import { beforeEach, describe, expect, it, vi } from "vitest";

const rpc = vi.fn();

vi.mock("@/lib/supabaseServer", () => ({
  supabaseServer: {
    rpc: (...args: unknown[]) => rpc(...args),
  },
}));

describe("accessLikesRanking soft-fail", () => {
  beforeEach(() => {
    rpc.mockReset();
  });

  it("returns empty list when rpc returns an error", async () => {
    rpc.mockResolvedValue({ data: null, error: { message: "boom" } });
    const { fetchGlobalAccessLikesRanking } = await import(
      "@/lib/ranking/accessLikesRanking"
    );
    await expect(fetchGlobalAccessLikesRanking("access")).resolves.toEqual([]);
  });

  it("returns empty list when rpc throws (network / SSG)", async () => {
    rpc.mockRejectedValue(new TypeError("fetch failed"));
    const { fetchGlobalAccessLikesRanking } = await import(
      "@/lib/ranking/accessLikesRanking"
    );
    await expect(fetchGlobalAccessLikesRanking("likes")).resolves.toEqual([]);
  });

  it("maps valid rpc rows", async () => {
    rpc.mockResolvedValue({
      data: [
        {
          content_id: "abc",
          title: "t",
          price: 100,
          count: 3,
          service: "digital",
          floor: "videoa",
        },
      ],
      error: null,
    });
    const { fetchGlobalAccessLikesRanking } = await import(
      "@/lib/ranking/accessLikesRanking"
    );
    await expect(fetchGlobalAccessLikesRanking("access")).resolves.toEqual([
      expect.objectContaining({ content_id: "abc", count: 3 }),
    ]);
  });
});
