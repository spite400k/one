import { beforeEach, describe, it, vi } from "vitest";
import { createGetRequest, expectJson } from "@/__tests__/helpers/api";
import { chainable, mockFrom } from "@/__tests__/helpers/supabaseRouteMock";

vi.mock("@/lib/supabaseServer", () => ({
  supabaseServer: {
    from: (...args: unknown[]) => mockFrom(...args),
  },
}));

import { GET } from "@/app/api/recommend/random/route";

describe("GET /api/recommend/random", () => {
  beforeEach(() => vi.clearAllMocks());

  it("returns random comic recommendations", async () => {
    mockFrom.mockReturnValueOnce(
      chainable({
        data: [
          {
            content_id: "c1",
            title: "Title 1",
            image_large_url: "/a.jpg",
            image_small_url: "/b.jpg",
          },
          {
            content_id: "c2",
            title: "Title 2",
            image_large_url: null,
            image_small_url: "/c.jpg",
          },
        ],
        error: null,
      }),
    );

    const res = await GET();
    const parsed = await expectJson(res, { status: 200 });

    expect(Array.isArray(parsed.json)).toBe(true);
    expect(parsed.json).toEqual(
      expect.arrayContaining([
        { content_id: "c1", title: "Title 1", thumbnail: "/a.jpg" },
        { content_id: "c2", title: "Title 2", thumbnail: "/c.jpg" },
      ]),
    );
  });

  it("returns 500 on supabase error", async () => {
    mockFrom.mockReturnValueOnce(
      chainable({ data: null, error: { message: "db fail" } }),
    );

    const res = await GET();
    await expectJson(res, { status: 500, body: { error: "db fail" } });
  });
});
