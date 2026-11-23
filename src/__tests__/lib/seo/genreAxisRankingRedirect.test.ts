import { describe, expect, it } from "vitest";
import type { SiteConfig } from "@/types/siteConfig";
import { resolveGenreAxisRankingPath } from "@/lib/seo/genreAxisRankingRedirect";

const genreSite: SiteConfig = {
  id: "kyonyu-av",
  brand: {
    name: "巨乳AVナビ",
    shortName: "巨乳AV",
    logoPath: "/img/x.webp",
    ogImagePath: "/img/x.webp",
    faviconPath: "/favicon.ico",
    iconPath: "/icon.png",
    placeholderPath: "/img/x.webp",
    placeholderSmallPath: "/img/x-sm.webp",
    titleSuffix: "｜巨乳AVナビ",
    description: "desc",
  },
  theme: {
    primary: "#ec4899",
    primaryHover: "#db2777",
    accent: "#f9a8d4",
    background: "#3b1530",
    surface: "#521f42",
  },
  dmm: {
    gridType: "digital_videoa",
    service: "digital",
    floor: "videoa",
    homeIsListing: true,
  },
  filters: {
    defaultGenreNames: ["巨乳"],
    lockGenreFilter: true,
    sidebar: ["makers"],
  },
  features: {
    floors: ["digital_videoa"],
    showActressHub: true,
    showMultiFloorHome: false,
    showGenreIndex: true,
  },
};

const floorSite: SiteConfig = {
  ...genreSite,
  filters: { ...genreSite.filters, defaultGenreNames: [] },
};

describe("resolveGenreAxisRankingPath", () => {
  it("redirects floor weekly/access/likes to genre canonical on genre-axis", () => {
    expect(resolveGenreAxisRankingPath("/ranking/videoa/weekly", genreSite)).toBe(
      "/ranking/genre/weekly",
    );
    expect(
      resolveGenreAxisRankingPath("/ranking/videoa/weekly/2026-w10", genreSite),
    ).toBe("/ranking/genre/weekly/2026-w10");
    expect(resolveGenreAxisRankingPath("/ranking/videoa/access", genreSite)).toBe(
      "/ranking/genre/access",
    );
    expect(resolveGenreAxisRankingPath("/ranking/access", genreSite)).toBe(
      "/ranking/genre/access",
    );
    expect(resolveGenreAxisRankingPath("/ranking/likes", genreSite)).toBe(
      "/ranking/genre/likes",
    );
  });

  it("does not redirect already-canonical genre paths on genre-axis", () => {
    expect(resolveGenreAxisRankingPath("/ranking/genre/weekly", genreSite)).toBeNull();
    expect(
      resolveGenreAxisRankingPath("/ranking/genre/weekly/2026-w10", genreSite),
    ).toBeNull();
  });

  it("redirects genre paths to primary floor on floor-axis", () => {
    expect(resolveGenreAxisRankingPath("/ranking/genre/weekly", floorSite)).toBe(
      "/ranking/videoa/weekly",
    );
    expect(
      resolveGenreAxisRankingPath("/ranking/genre/weekly/2026-w10", floorSite),
    ).toBe("/ranking/videoa/weekly/2026-w10");
    expect(resolveGenreAxisRankingPath("/ranking/genre/access", floorSite)).toBe(
      "/ranking/videoa/access",
    );
  });
});
