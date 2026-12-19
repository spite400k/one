import { beforeEach, describe, expect, it, vi } from "vitest";
import { expectJson } from "@/__tests__/helpers/api";
import { chainable, mockFrom } from "@/__tests__/helpers/supabaseRouteMock";

vi.mock("@/lib/supabaseServer", () => ({
  supabaseServer: {
    from: (...args: unknown[]) => mockFrom(...args),
  },
}));

import { GET } from "@/app/api/recommend/random/route";

describe("GET /api/recommend/random", () => {
  beforeEach(() => vi.clearAllMocks());

  it("filters by site genres and floors, returns detail href", async () => {
    const q = chainable({
      data: [
        {
          content_id: "c1",
          floor: "videoa",
          title: "Title 1",
          image_large_url: "/a.jpg",
          image_small_url: "/b.jpg",
        },
        {
          content_id: "c2",
          floor: "videoa",
          title: "Title 2",
          image_large_url: null,
          image_small_url: "/c.jpg",
        },
      ],
      error: null,
    });
    mockFrom.mockReturnValueOnce(q);

    const res = await GET();
    const parsed = await expectJson(res, { status: 200 });

    expect((q.overlaps as ReturnType<typeof vi.fn>).mock.calls).toEqual([
      ["genres", ["巨乳"]],
    ]);
    expect((q.in as ReturnType<typeof vi.fn>).mock.calls).toEqual([
      ["floor", ["videoa"]],
    ]);
    expect(
      (q.eq as ReturnType<typeof vi.fn>).mock.calls.some(
        (args) => args[0] === "floor" && args[1] === "comic",
      ),
    ).toBe(false);
    expect(parsed.json).toHaveLength(2);
    expect(parsed.json).toEqual(
      expect.arrayContaining([
        {
          content_id: "c1",
          title: "Title 1",
          href: "/videoa/c1",
          thumbnail: "/a.jpg",
        },
        {
          content_id: "c2",
          title: "Title 2",
          href: "/videoa/c2",
          thumbnail: "/c.jpg",
        },
      ]),
    );
  });

  it("drops items whose floor has no detail route", async () => {
    mockFrom.mockReturnValueOnce(
      chainable({
        data: [
          {
            content_id: "x1",
            floor: "unknown",
            title: "X",
            image_large_url: "/x.jpg",
            image_small_url: null,
          },
        ],
        error: null,
      }),
    );

    const res = await GET();
    const parsed = await expectJson(res, { status: 200 });
    expect(parsed.json).toEqual([]);
  });

  it("returns 500 on supabase error", async () => {
    mockFrom.mockReturnValueOnce(
      chainable({ data: null, error: { message: "db fail" } }),
    );

    const res = await GET();
    await expectJson(res, { status: 500, body: { error: "db fail" } });
  });
});
