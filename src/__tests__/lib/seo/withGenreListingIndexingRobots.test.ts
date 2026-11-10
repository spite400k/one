import { describe, expect, it } from "vitest";
import { withGenreListingIndexingRobots } from "@/lib/seo/withGenreListingIndexingRobots";

describe("withGenreListingIndexingRobots", () => {
  it("sets index,follow when the genre path is public", async () => {
    const meta = await withGenreListingIndexingRobots(
      { title: "t" },
      "/videoc/genre",
    );
    expect(meta.robots).toEqual({ index: true, follow: true });
  });

  it("sets noindex when the genre path is not public", async () => {
    const meta = await withGenreListingIndexingRobots(
      { title: "t", description: "d" },
      "/videoa/genre/999999",
    );
    expect(meta.robots).toEqual({ index: false, follow: false });
    expect(meta.title).toBe("t");
  });
});
