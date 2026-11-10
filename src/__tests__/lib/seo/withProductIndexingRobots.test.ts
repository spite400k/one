import { describe, expect, it } from "vitest";
import { withProductIndexingRobots } from "@/lib/seo/withProductIndexingRobots";
import { makeDMMItem } from "@/__tests__/helpers/lib";

describe("withProductIndexingRobots", () => {
  it("indexes paths in the public set", async () => {
    const meta = await withProductIndexingRobots(
      { title: "t" },
      makeDMMItem(),
      "/videoa",
    );
    expect(meta.robots).toEqual({ index: true, follow: true });
    expect(meta.title).toBe("t");
  });

  it("noindexes paths outside the public set", async () => {
    const meta = await withProductIndexingRobots(
      { title: "t" },
      makeDMMItem(),
      "/videoa/not-in-index-set",
    );
    expect(meta.robots).toEqual({ index: false, follow: false });
  });
});
