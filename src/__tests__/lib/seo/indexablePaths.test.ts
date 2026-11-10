import { describe, expect, it } from "vitest";
import {
  isIndexablePublicPath,
  normalizePathname,
  pathSetFromList,
  pickDiscoveryPaths,
} from "@/lib/seo/indexablePaths";

describe("indexablePaths", () => {
  it("normalizes trailing slashes and missing leading slash", () => {
    expect(normalizePathname("")).toBe("/");
    expect(normalizePathname("/")).toBe("/");
    expect(normalizePathname("videoa")).toBe("/videoa");
    expect(normalizePathname("/videoa/")).toBe("/videoa");
    expect(normalizePathname("  /comic/123/  ")).toBe("/comic/123");
  });

  it("builds a unique path set", () => {
    expect([...pathSetFromList(["/a/", "a", "/b"])].sort()).toEqual(["/a", "/b"]);
  });

  it("keeps known indexed hub paths", () => {
    expect(isIndexablePublicPath("/videoa")).toBe(true);
    expect(isIndexablePublicPath("/not-a-real-page")).toBe(false);
  });

  it("picks highest scoring discovery paths up to the limit", () => {
    const picked = pickDiscoveryPaths(
      [
        { path: "/videoa/low", score: 1 },
        { path: "/videoa/high", score: 9 },
        { path: "/videoa", score: 99 },
        { path: "/videoa/mid", score: 5 },
      ],
      ["/videoa"],
      2,
    );
    expect(picked).toEqual(["/videoa/high", "/videoa/mid"]);
  });

  it("returns no discovery paths when the limit is 0", () => {
    expect(pickDiscoveryPaths([{ path: "/x", score: 1 }], [], 0)).toEqual([]);
    expect(pickDiscoveryPaths([{ path: "/x", score: 1 }], [], Number.NaN)).toEqual(
      [],
    );
  });
});
