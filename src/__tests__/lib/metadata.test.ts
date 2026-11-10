import { afterEach, describe, expect, it } from "vitest";
import {
  formatPortalListDocumentTitle,
  generateBreadcrumbJsonLd,
  generateCollectionActressJsonLd,
  generateCollectionJsonLd,
  generatePageMeta,
} from "@/lib/metadata";
import { makeDMMItem, makeMstActress } from "@/__tests__/helpers/lib";

describe("metadata", () => {
  afterEach(() => {
    process.env.NEXT_PUBLIC_SITE_URL = "https://www.fanzaportal.com";
  });

  it("uses fallback site url when env is unset", () => {
    delete process.env.NEXT_PUBLIC_SITE_URL;
    const { metadata } = generatePageMeta({
      pageTitle: "テスト",
      path: "/test",
    });
    expect(metadata.alternates?.canonical).toBe("https://www.fanzaportal.com/test");
  });
  it("formatPortalListDocumentTitle extends short titles without FANZA prefix", () => {
    expect(formatPortalListDocumentTitle("短")).toBe(
      "短｜人気・新着作品まとめ｜巨乳AVナビ",
    );
    expect(formatPortalListDocumentTitle("短")).not.toContain("FANZA配信");
    const longTitle = "あ".repeat(40);
    expect(formatPortalListDocumentTitle(longTitle)).toBe(`${longTitle}｜巨乳AVナビ`);
  });

  it("generatePageMeta builds metadata with custom description", () => {
    const { metadata, h1Text } = generatePageMeta({
      pageTitle: "コミック",
      path: "/comic/",
      description: "カスタム説明",
    });
    expect(metadata.description).toBe("カスタム説明");
    expect(metadata.alternates?.canonical).toBe(
      `${process.env.NEXT_PUBLIC_SITE_URL}/comic`,
    );
    expect(h1Text).toBe("コミック");
  });

  it("generatePageMeta uses content-first default description", () => {
    const { metadata } = generatePageMeta({
      pageTitle: "新着",
      path: "/new",
    });
    expect(metadata.description).toBe(
      "新着の人気作品・新着を一覧で比較。無料サンプルから気になる作品を探せます。",
    );
    expect(metadata.description).not.toContain("FANZAで人気");
  });

  it("generateCollectionJsonLd builds item list", () => {
    const jsonLd = generateCollectionJsonLd(
      "一覧",
      "/videoa",
      [makeDMMItem({ content_id: "x1", title: "T1" })],
    );
    expect(jsonLd.mainEntity.itemListElement).toHaveLength(1);
    expect(jsonLd.mainEntity.itemListElement[0].url).toContain("/videoa/x1");
  });

  it("generateCollectionActressJsonLd normalizes path", () => {
    const jsonLd = generateCollectionActressJsonLd(
      "女優",
      "actress",
      [makeMstActress({ actress_id: 42, name: "A" })],
    );
    expect(jsonLd.url).toContain("/actress");
    expect(jsonLd.mainEntity.itemListElement[0].name).toBe("A");
  });

  it("generateCollectionJsonLd handles empty items", () => {
    const jsonLd = generateCollectionJsonLd("一覧", "/videoa", []);
    expect(jsonLd.mainEntity.itemListElement).toEqual([]);
    const nullItems = generateCollectionJsonLd(
      "一覧",
      "/videoa",
      null as unknown as ReturnType<typeof makeDMMItem>[],
    );
    expect(nullItems.mainEntity.itemListElement).toEqual([]);
  });

  it("generateBreadcrumbJsonLd handles absolute and relative hrefs", () => {
    const jsonLd = generateBreadcrumbJsonLd([
      { label: "Home", href: "/" },
      { label: "External", href: "https://example.com" },
      { label: "Current" },
    ]);
    expect(jsonLd.itemListElement).toHaveLength(3);
    expect(jsonLd.itemListElement[1].item).toBe("https://example.com");
    expect(jsonLd.itemListElement[2].item).toBeUndefined();
  });
});
