import { describe, expect, it } from "vitest";
import { shouldIncludePeopleFacets } from "@/lib/fetchItemsData";

describe("shouldIncludePeopleFacets", () => {
  it("includes videoa, videoc, and photo", () => {
    expect(shouldIncludePeopleFacets("videoa")).toBe(true);
    expect(shouldIncludePeopleFacets("videoc")).toBe(true);
    expect(shouldIncludePeopleFacets("photo")).toBe(true);
  });

  it("excludes comic and digital_doujin", () => {
    expect(shouldIncludePeopleFacets("comic")).toBe(false);
    expect(shouldIncludePeopleFacets("digital_doujin")).toBe(false);
  });
});
