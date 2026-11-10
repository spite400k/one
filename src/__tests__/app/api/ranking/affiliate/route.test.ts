import { beforeEach, describe, expect, it, vi } from "vitest";

const rpc = vi.fn();

vi.mock("@/lib/supabaseServer", () => ({
  supabaseServer: { rpc },
}));

describe("GET /api/ranking/affiliate", () => {
  beforeEach(() => {
    rpc.mockReset();
  });

  it("returns ranking items and daily trend", async () => {
    rpc.mockImplementation(async (name: string) => {
      if (name === "get_affiliate_click_ranking") {
        return {
          data: [
            {
              content_id: "c1",
              title: "T",
              count: 10,
              rank: 1,
              prev_count: 5,
              prev_rank: 2,
              rank_diff: 1,
              change_rate: 100,
              service: "digital",
              floor: "videoa",
              price: 1000,
            },
          ],
          error: null,
        };
      }
      return {
        data: [
          {
            day: "2026-09-01",
            content_id: "c1",
            title: "T",
            click_count: 3,
          },
        ],
        error: null,
      };
    });

    const { GET } = await import("@/app/api/ranking/affiliate/route");
    const res = await GET(
      new Request("https://example.com/api/ranking/affiliate?days=7"),
    );
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.items[0].content_id).toBe("c1");
    expect(json.daily[0].click_count).toBe(3);
    expect(rpc).toHaveBeenCalledWith(
      "get_affiliate_click_ranking",
      expect.objectContaining({ days: 7 }),
    );
    expect(rpc).toHaveBeenCalledWith(
      "get_affiliate_click_daily_trend",
      expect.any(Object),
    );
  });
});
