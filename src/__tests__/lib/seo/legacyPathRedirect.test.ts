import { describe, expect, it } from "vitest";
import {
  resolveLegacyPath,
  stripTrailingSlash,
} from "@/lib/seo/legacyPathRedirect";

describe("stripTrailingSlash", () => {
  it("keeps root and strips other trailing slashes", () => {
    expect(stripTrailingSlash("/")).toBe("/");
    expect(stripTrailingSlash("/comic/")).toBe("/comic");
    expect(stripTrailingSlash("/comic/abc")).toBe("/comic/abc");
  });
});

describe("resolveLegacyPath", () => {
  it("maps /ebook/comic to /comic", () => {
    expect(resolveLegacyPath("/ebook/comic")).toBe("/comic");
    expect(resolveLegacyPath("/ebook/comic/")).toBe("/comic");
    expect(resolveLegacyPath("/ebook/comic/b123")).toBe("/comic/b123");
  });

  it("maps /ebook/photo to /photo", () => {
    expect(resolveLegacyPath("/ebook/photo")).toBe("/photo");
    expect(resolveLegacyPath("/ebook/photo/b456")).toBe("/photo/b456");
  });

  it("maps /ebook/photo/performers to /actress before photo rule", () => {
    expect(resolveLegacyPath("/ebook/photo/performers/179175")).toBe(
      "/actress/179175",
    );
  });

  it("maps ranking/ebook floors", () => {
    expect(resolveLegacyPath("/ranking/ebook/comic/likes")).toBe(
      "/ranking/comic/likes",
    );
    expect(resolveLegacyPath("/ranking/ebook/photo/weekly/2026-w26")).toBe(
      "/ranking/photo/weekly/2026-w26",
    );
  });

  it("maps plural legacy segments", () => {
    expect(resolveLegacyPath("/comics/abc")).toBe("/comic/abc");
    expect(resolveLegacyPath("/videos/xyz")).toBe("/videoc/xyz");
    expect(resolveLegacyPath("/doujins/d1")).toBe("/digital_doujin/d1");
  });

  it("returns null for already-canonical paths", () => {
    expect(resolveLegacyPath("/comic/b123")).toBeNull();
    expect(resolveLegacyPath("/photo")).toBeNull();
    expect(resolveLegacyPath("/ranking/comic/likes")).toBeNull();
    expect(resolveLegacyPath("/")).toBeNull();
    expect(resolveLegacyPath("/content/b123")).toBeNull();
    expect(resolveLegacyPath("/item/b123")).toBeNull();
  });

  it("maps dropped ebook floors to comic hub or /content resolve", () => {
    expect(resolveLegacyPath("/ebook/novel")).toBe("/comic");
    expect(resolveLegacyPath("/ebook/otherbooks")).toBe("/comic");
    expect(resolveLegacyPath("/ebook/novel/x")).toBe("/content/x");
    expect(resolveLegacyPath("/ebook/otherbooks/y")).toBe("/content/y");
    expect(resolveLegacyPath("/novel/z")).toBe("/content/z");
    expect(resolveLegacyPath("/otherbooks/w")).toBe("/content/w");
  });

  it("maps flat weekly ranking slugs", () => {
    expect(resolveLegacyPath("/ranking/ebook-comic-2026-week26")).toBe(
      "/ranking/comic/weekly/2026-w26",
    );
    expect(resolveLegacyPath("/ranking/ebook-photo-2026-week9")).toBe(
      "/ranking/photo/weekly/2026-w09",
    );
    expect(resolveLegacyPath("/ranking/ebook-novel-2026-week27")).toBe(
      "/ranking/comic/weekly",
    );
    expect(resolveLegacyPath("/ranking/ebook-otherbooks-2026-week13")).toBe(
      "/ranking/comic/weekly",
    );
  });

  it("maps access/likes weekly aliases", () => {
    expect(resolveLegacyPath("/ranking/access-weekly")).toBe("/ranking/access");
    expect(resolveLegacyPath("/ranking/likes-weekly")).toBe("/ranking/likes");
  });

  it("collapses discontinued floors to hubs", () => {
    expect(resolveLegacyPath("/talent/前田敦子")).toBe("/actress");
    expect(resolveLegacyPath("/lod/ske48")).toBe("/");
    expect(resolveLegacyPath("/mono/cd")).toBe("/");
    expect(resolveLegacyPath("/pcsoft/digital_pcgame")).toBe("/");
    expect(resolveLegacyPath("/dmmtv_video")).toBe("/");
    expect(resolveLegacyPath("/ranking/lod/ske48/weekly")).toBe("/ranking");
    expect(resolveLegacyPath("/ranking/mono/dvd/weekly")).toBe("/ranking");
    expect(resolveLegacyPath("/ranking/ebook")).toBe("/ranking");
  });

  it("maps digital_doujin_tl/bl aliases", () => {
    expect(resolveLegacyPath("/digital_doujin_tl/d_688451")).toBe(
      "/digital_doujin/d_688451",
    );
    expect(resolveLegacyPath("/digital_doujin_bl/d_709107")).toBe(
      "/digital_doujin/d_709107",
    );
  });
});
