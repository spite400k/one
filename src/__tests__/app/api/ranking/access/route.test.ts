import { beforeEach, describe, expect, it, vi } from "vitest";
import { createGetRequest } from "@/__tests__/helpers/api";
import { mockFrom, mockRpc, mockStorageFrom } from "@/__tests__/helpers/supabaseRouteMock";

vi.mock("@/lib/supabaseServer", () => ({
  supabaseServer: {
    from: (...args: unknown[]) => mockFrom(...args),
    rpc: (...args: unknown[]) => mockRpc(...args),
    storage: { from: (...args: unknown[]) => mockStorageFrom(...args) },
  },
}));

import { GET } from "@/app/api/ranking/access/route";

describe("GET /api/ranking/access", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockFrom.mockImplementation((table: string) => {
      if (table === "mst_genre_sort") {
        return {
          select: () => ({
            eq: () => ({
              eq: () => ({
                in: async () => ({
                  data: [{ genre_id: 20, genres_name: "巨乳" }],
                  error: null,
                }),
              }),
            }),
          }),
        };
      }
      return {
        select: () => ({
          in: async () => ({
            data: [
              { content_id: "abc123", genres: ["巨乳"], genre_ids: [20] },
            ],
            error: null,
          }),
        }),
      };
    });
  });

  it("returns ranking items with replaced affiliate url", async () => {
    mockRpc.mockResolvedValueOnce({
      data: [
        {
          content_id: "abc123",
          title: "t",
          price: 100,
          count: 3,
          service: "digital",
          floor: "videoa",
          affiliate_url: "https://al.fanza.co.jp/?lurl=x&af_id=old-id",
        },
      ],
      error: null,
    });
    const res = await GET(createGetRequest("/api/ranking/access?days=3&limit=5"));
    const json = await res.json();
    expect(res.status).toBe(200);
    expect(json.items[0].content_id).toBe("abc123");
    expect(json.items[0].affiliate_url).toBe(
      "https://al.fanza.co.jp/?lurl=x&af_id=test-affiliate-id",
    );
  });

  it("returns empty items when rpc soft-fails", async () => {
    mockRpc.mockResolvedValueOnce({ data: null, error: { message: "rpc fail" } });
    const res = await GET(createGetRequest("/api/ranking/access"));
    const json = await res.json();
    expect(res.status).toBe(200);
    expect(json.items).toEqual([]);
  });
});
