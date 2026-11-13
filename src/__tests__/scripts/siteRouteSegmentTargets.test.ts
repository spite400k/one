import { readFileSync } from "fs";
import path from "path";
import { describe, expect, it } from "vitest";
import { SITE_ROUTE_SEGMENT_TARGETS } from "../../../scripts/siteRouteSegmentTargets.mjs";

describe("SITE_ROUTE_SEGMENT_TARGETS", () => {
  it("covers the floor and actress hub pages that need SITE_ID-aware SSG", () => {
    const files = SITE_ROUTE_SEGMENT_TARGETS.map((t) => t.file);
    expect(files).toEqual(
      expect.arrayContaining([
        "src/app/(main)/comic/page.tsx",
        "src/app/(main)/comic/genre/page.tsx",
        "src/app/(main)/comic/genre/weekly/page.tsx",
        "src/app/(main)/photo/page.tsx",
        "src/app/(main)/photo/genre/page.tsx",
        "src/app/(main)/digital_doujin/page.tsx",
        "src/app/(main)/digital_doujin/genre/page.tsx",
        "src/app/(main)/digital_doujin/genre/weekly/page.tsx",
        "src/app/(main)/videoa/page.tsx",
        "src/app/(main)/videoa/genre/page.tsx",
        "src/app/(main)/videoa/genre/weekly/page.tsx",
        "src/app/(main)/videoc/page.tsx",
        "src/app/(main)/videoc/genre/page.tsx",
        "src/app/(main)/videoc/genre/weekly/page.tsx",
        "src/app/(main)/actress/page.tsx",
        "src/app/(main)/actress/kana/[row]/page.tsx",
        "src/app/(main)/ranking/actress/access/page.tsx",
      ]),
    );
    expect(SITE_ROUTE_SEGMENT_TARGETS).toHaveLength(17);
  });

  it("requires SITE_ROUTE_SEGMENT markers in every target page", () => {
    const root = path.resolve(__dirname, "../../..");
    for (const target of SITE_ROUTE_SEGMENT_TARGETS) {
      const source = readFileSync(path.join(root, target.file), "utf8");
      expect(source).toContain("/* SITE_ROUTE_SEGMENT_BEGIN */");
      expect(source).toContain("/* SITE_ROUTE_SEGMENT_END */");
      expect(source).toContain('export const dynamic = "force-static";');
      expect(source).toContain("export const revalidate = 3600;");
    }
  });
});
