import { describe, expect, it } from "vitest";
import {
  buildSiteGenreScope,
  genreSitemapFilename,
  hasRestrictedGenreScope,
  isWeeklyRankingFloorEnabled,
  listStaleSitemapFiles,
  shouldIncludeGenreInSitemap,
} from "@/lib/seo/sitemapSiteScope";

describe("buildSiteGenreScope", () => {
  it("trims names and merges defaultGenreId with resolved ids", () => {
    const scope = buildSiteGenreScope({
      defaultGenreNames: [" 巨乳 ", "", "熟女"],
      defaultGenreId: 1036,
      resolvedGenreIds: [2002, Number.NaN],
    });
    expect(scope.allowedNames).toEqual(["巨乳", "熟女"]);
    expect([...scope.allowedIds].sort((a, b) => a - b)).toEqual([1036, 2002]);
  });

  it("treats empty config as unrestricted", () => {
    const scope = buildSiteGenreScope({});
    expect(hasRestrictedGenreScope(scope)).toBe(false);
  });
});

describe("shouldIncludeGenreInSitemap", () => {
  const restricted = buildSiteGenreScope({
    defaultGenreNames: ["巨乳"],
    defaultGenreId: 1036,
  });

  it("allows all genres when unrestricted", () => {
    const open = buildSiteGenreScope({});
    expect(
      shouldIncludeGenreInSitemap({ genre_id: 1, genres_name: "人妻" }, open),
    ).toBe(true);
  });

  it("matches by id or name", () => {
    expect(
      shouldIncludeGenreInSitemap(
        { genre_id: 1036, genres_name: "別名義" },
        restricted,
      ),
    ).toBe(true);
    expect(
      shouldIncludeGenreInSitemap(
        { genre_id: 999, genres_name: "巨乳" },
        restricted,
      ),
    ).toBe(true);
    expect(
      shouldIncludeGenreInSitemap(
        { genre_id: 999, genres_name: "人妻・主婦" },
        restricted,
      ),
    ).toBe(false);
  });
});

describe("genreSitemapFilename", () => {
  it("uses siteId when genre scope is restricted", () => {
    const scope = buildSiteGenreScope({ defaultGenreNames: ["巨乳"] });
    expect(
      genreSitemapFilename({
        siteId: "kyonyu-av",
        filetype: "videoa",
        scope,
      }),
    ).toBe("sitemap-genre-kyonyu-av.xml");
  });

  it("falls back to filetype when unrestricted", () => {
    const scope = buildSiteGenreScope({});
    expect(
      genreSitemapFilename({
        siteId: "kyonyu-av",
        filetype: "videoa",
        scope,
      }),
    ).toBe("sitemap-genre-videoa.xml");
  });
});

describe("isWeeklyRankingFloorEnabled", () => {
  it("requires enabled filetype and skips excluded floors", () => {
    const enabled = new Set(["videoa", "comic"]);
    const excluded = new Set(["photo"]);
    expect(isWeeklyRankingFloorEnabled("videoa", enabled, excluded)).toBe(true);
    expect(isWeeklyRankingFloorEnabled("comic", enabled, excluded)).toBe(true);
    expect(isWeeklyRankingFloorEnabled("videoc", enabled, excluded)).toBe(
      false,
    );
    expect(isWeeklyRankingFloorEnabled("photo", enabled, excluded)).toBe(
      false,
    );
  });
});

describe("listStaleSitemapFiles", () => {
  it("lists sitemap xml not kept by this generation", () => {
    const stale = listStaleSitemapFiles(
      [
        "sitemap.xml",
        "sitemap-videoa.xml",
        "sitemap-comic.xml",
        "robots.txt",
        "sitemap-genre-videoa.xml",
      ],
      new Set(["sitemap.xml", "sitemap-videoa.xml", "sitemap-genre-kyonyu-av.xml"]),
    );
    expect(stale.sort()).toEqual([
      "sitemap-comic.xml",
      "sitemap-genre-videoa.xml",
    ]);
  });
});
