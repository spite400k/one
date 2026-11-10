import { describe, expect, it } from "vitest";
import {
  excludeFeaturedWorks,
  pickFeaturedWorks,
} from "@/lib/actress/pickFeaturedWorks";
import type { ActressWork } from "@/lib/actress/fetchActressWorks";

function work(overrides: Partial<ActressWork> = {}): ActressWork {
  return {
    id: "1",
    content_id: "a",
    floor: "videoa",
    title: "作品A",
    image_large_url: null,
    ...overrides,
  };
}

describe("pickFeaturedWorks", () => {
  it("prioritizes higher review score", () => {
    const picked = pickFeaturedWorks(
      [
        work({ content_id: "low", review_average: 3, review_count: 10 }),
        work({ content_id: "high", review_average: 4.8, review_count: 100 }),
      ],
      1,
    );
    expect(picked[0]?.content_id).toBe("high");
  });

  it("limits result count", () => {
    expect(pickFeaturedWorks([work(), work({ content_id: "b" }), work({ content_id: "c" })], 2)).toHaveLength(2);
  });
});

describe("excludeFeaturedWorks", () => {
  it("removes featured works from list", () => {
    const all = [work(), work({ content_id: "b" })];
    const featured = [work()];
    expect(excludeFeaturedWorks(all, featured)).toEqual([work({ content_id: "b" })]);
  });
});
