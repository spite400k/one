import { describe, expect, it } from "vitest";
import { buildItemDetailH1 } from "@/lib/seo/buildItemDetailH1";
import { buildItemDetailDocumentTitle } from "@/lib/seo/buildItemDetailDocumentTitle";
import { makeDMMItem } from "@/__tests__/helpers/lib";

describe("buildItemDetailH1", () => {
  it("matches document title core (brand suffix stripped)", () => {
    const item = makeDMMItem({
      title: "制服とスーツ",
      actress: ["山田花子"],
      content_id: "ipzz00893",
      genres: ["OL"],
      floor: "videoa",
      service: "digital",
    });
    const h1 = buildItemDetailH1(item, "動画(AV)");
    const title = buildItemDetailDocumentTitle(item, "動画(AV)");
    expect(h1).toContain("制服とスーツ");
    expect(h1).toContain("山田花子");
    expect(h1).toContain("IPZZ-00893");
    expect(title).toBe(`${h1}｜巨乳AVナビ`);
  });

  it("shortens long titles the same way as document title (P0 gqhb00022)", () => {
    const item = makeDMMItem({
      title: "234人の極楽フェラチオで抜く！！278射精2388分の鬼MEGA盛りスペシャル",
      actress: ["松本いちか", "美園和花"],
      content_id: "gqhb00022",
      product_id: "gqhb00022",
      genres: ["フェラ"],
      floor: "videoa",
      service: "digital",
    });
    const h1 = buildItemDetailH1(item, "動画(AV)");
    const title = buildItemDetailDocumentTitle(item, "動画(AV)");
    expect(h1).toContain("GQHB-00022");
    expect(h1).toContain("松本いちか");
    expect(title).toBe(`${h1}｜巨乳AVナビ`);
    expect(h1.length).toBeLessThan(
      "234人の極楽フェラチオで抜く！！278射精2388分の鬼MEGA盛りスペシャル（松本いちか・美園和花）【GQHB-00022】"
        .length,
    );
  });

  it("falls back to title-derived core only", () => {
    const h1 = buildItemDetailH1(
      makeDMMItem({
        title: "作品名のみ",
        actress: [],
        content_id: "",
        product_id: "",
        genres: [],
        floor: "videoa",
        service: "digital",
      }),
      "動画(AV)",
    );
    expect(h1).toContain("作品名のみ");
    expect(h1).not.toContain("巨乳AVナビ");
  });

  it("normalizes product_id in H1", () => {
    expect(
      buildItemDetailH1(
        makeDMMItem({
          title: "作品T",
          actress: [],
          product_id: "sone00111",
          genres: [],
          floor: "videoa",
        }),
        "動画(AV)",
      ),
    ).toContain("SONE-00111");
  });

  it("extracts actress name from JSON object payload", () => {
    const h1 = buildItemDetailH1(
      makeDMMItem({
        title:
          "FIRST IMPRESSION 193 天性の愛らしさと洗練された気品 元芸能人お姉さん AV DEBUT 白石るな",
        actress:
          '[{"id":1112139,"name":"白石るな","ruby":"しらいしるな"}]' as unknown as string[],
        content_id: "ipzz00893",
        floor: "videoa",
        service: "digital",
      }),
      "動画(AV)",
    );
    expect(h1).toContain("白石るな");
    expect(h1).toContain("IPZZ-00893");
  });
});
