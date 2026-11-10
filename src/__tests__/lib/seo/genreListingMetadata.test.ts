import { describe, expect, it } from "vitest";
import {
  buildGenreIndexMetadata,
  buildGenreListingMetadata,
  buildGenreListingPageTitle,
  buildGenreIndexPageTitle,
  buildMissingGenreListingMetadata,
} from "@/lib/seo/genreListingMetadata";

describe("buildGenreListingPageTitle", () => {
  it("builds content-first page title", () => {
    expect(buildGenreListingPageTitle("制服とスーツ", "同人誌")).toBe(
      "「制服とスーツ」の同人誌人気・新着作品一覧",
    );
  });
});

describe("buildGenreIndexPageTitle", () => {
  it("builds genre index page title", () => {
    expect(buildGenreIndexPageTitle("動画(AV)")).toBe("動画(AV)人気ジャンル一覧");
  });
});

describe("buildGenreIndexMetadata", () => {
  it("builds content-first metadata for genre index", () => {
    const meta = buildGenreIndexMetadata("digital_videoa");
    expect(meta.title).toContain("動画(AV)人気ジャンル一覧");
    expect(meta.title).toContain("巨乳AVナビ");
    expect(meta.description).not.toMatch(/^FANZA/);
    expect(String(meta.description)).toContain("ジャンル名");
    expect(String(meta.description).length).toBeGreaterThanOrEqual(80);
    expect(String(meta.description).length).toBeLessThanOrEqual(120);
    expect(meta.alternates?.canonical).toContain("/videoa/genre");
  });
});

describe("buildGenreListingMetadata", () => {
  it("builds content-first metadata for genre listing", () => {
    const meta = buildGenreListingMetadata("123", "テストジャンル", "digital_videoa");
    expect(meta.title).toContain("「テストジャンル」の動画(AV)人気・新着作品一覧");
    expect(meta.title).toContain("巨乳AVナビ");
    expect(meta.title).not.toContain("FANZA配信");
    expect(meta.description).toContain("テストジャンル");
    expect(meta.description).toContain("ジャンル名");
    expect(meta.description).not.toMatch(/^FANZA/);
    expect(String(meta.description).length).toBeGreaterThanOrEqual(80);
    expect(String(meta.description).length).toBeLessThanOrEqual(120);
    expect(meta.alternates?.canonical).toContain("/videoa/genre/123");
  });

  it("keeps short genre names within the description band", () => {
    const meta = buildGenreListingMetadata("93", "巨乳", "ebook_comic");
    expect(String(meta.description).length).toBeGreaterThanOrEqual(80);
    expect(String(meta.description).length).toBeLessThanOrEqual(120);
    expect(meta.title).toContain("「巨乳」のコミック");
  });

  it("uses doujin-style page title for digital doujin genres", () => {
    const meta = buildGenreListingMetadata("456", "制服とスーツ", "doujin_digital_doujin");
    expect(meta.title).toContain("「制服とスーツ」の同人誌人気・新着作品一覧");
  });
});

describe("buildMissingGenreListingMetadata", () => {
  it("avoids FANZA-first root default and sets noindex", () => {
    const meta = buildMissingGenreListingMetadata("4021", "digital_videoa");
    expect(String(meta.title)).toContain("見つかりません");
    expect(String(meta.title)).not.toMatch(/^巨乳AVナビ/);
    expect(String(meta.description)).not.toMatch(/^FANZA/);
    expect(meta.robots).toEqual({ index: false, follow: false });
    expect(meta.alternates?.canonical).toContain("/videoa/genre/4021");
  });
});
