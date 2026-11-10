import { describe, expect, it } from "vitest";
import { buildItemDetailDocumentTitle } from "@/lib/seo/buildItemDetailDocumentTitle";
import { makeDMMItem } from "@/__tests__/helpers/lib";

const SUFFIX = "｜巨乳AVナビ";

describe("buildItemDetailDocumentTitle", () => {
  it("puts work title, actress, and product code in the title", () => {
    const title = buildItemDetailDocumentTitle(
      makeDMMItem({
        title: "制服とスーツ",
        actress: ["山田花子"],
        genres: ["OL"],
        content_id: "ipzz00893",
      }),
      "動画(AV)",
    );
    expect(title.startsWith("制服とスーツ")).toBe(true);
    expect(title).toContain("山田花子");
    expect(title).toContain("IPZZ-00893");
    expect(title).toContain("OL");
    expect(title.indexOf("制服とスーツ")).toBeLessThan(20);
    expect(title.endsWith(SUFFIX)).toBe(true);
    expect(title).not.toContain("FANZAPORTAL");
  });

  it("prefers product_id when available", () => {
    const title = buildItemDetailDocumentTitle(
      makeDMMItem({
        title: "人気作品タイトル",
        actress: ["女優A"],
        content_id: "ipzz00893",
        product_id: "IPZZ-00893",
      }),
      "動画(AV)",
    );
    expect(title).toContain("IPZZ-00893");
  });

  it("includes genre and category for video works", () => {
    const title = buildItemDetailDocumentTitle(
      makeDMMItem({
        title: "人気作品タイトル",
        actress: ["女優A"],
        genres: ["制服"],
      }),
      "動画(AV)",
    );
    expect(title).toContain("制服");
    expect(title).toContain("動画(AV)");
  });

  it("includes maker when requested for comic/doujin", () => {
    const title = buildItemDetailDocumentTitle(
      makeDMMItem({ title: "短い作品", maker: "サークル名" }),
      "同人誌",
      { includeMaker: true },
    );
    expect(title).toContain("サークル名");
    expect(title).toContain("同人誌");
  });

  it("pads short titles without actress or genre", () => {
    const title = buildItemDetailDocumentTitle(
      makeDMMItem({ title: "短", content_id: "" }),
      "動画(AV)",
    );
    expect(title).toContain("サンプル・レビュー");
    expect(title.endsWith(SUFFIX)).toBe(true);
  });

  it("handles missing or invalid actress metadata", () => {
    expect(
      buildItemDetailDocumentTitle(
        makeDMMItem({ title: "作品T", actress: null as unknown as string[] }),
        "動画(AV)",
      ),
    ).toContain("作品T");
    expect(
      buildItemDetailDocumentTitle(makeDMMItem({ title: "作品T", actress: [] }), "動画(AV)"),
    ).toContain("作品T");
  });

  it("omits maker when includeMaker is false", () => {
    const title = buildItemDetailDocumentTitle(
      makeDMMItem({ title: "作品名", maker: "MK" }),
      "動画(AV)",
      { includeMaker: false },
    );
    expect(title).not.toContain("MK");
  });

  it("clamps very long titles", () => {
    const longTitle = "とても長い作品タイトル".repeat(5);
    const title = buildItemDetailDocumentTitle(
      makeDMMItem({ title: longTitle }),
      "動画(AV)",
    );
    expect(title.length).toBeLessThanOrEqual(58);
    expect(title.endsWith(SUFFIX)).toBe(true);
  });

  it("shortens long best-of titles so actress and code survive (P0 gqhb00022)", () => {
    const title = buildItemDetailDocumentTitle(
      makeDMMItem({
        title: "234人の極楽フェラチオで抜く！！278射精2388分の鬼MEGA盛りスペシャル",
        actress: ["松本いちか", "美園和花"],
        content_id: "gqhb00022",
        genres: ["フェラ"],
      }),
      "動画(AV)",
    );
    expect(title.length).toBeLessThanOrEqual(58);
    expect(title.endsWith(SUFFIX)).toBe(true);
    expect(title).toContain("松本いちか");
    expect(title).toContain("GQHB-00022");
    expect(title).not.toMatch(/動画\(\…/);
    expect(title).not.toContain("｜動画(…｜");
  });
});
