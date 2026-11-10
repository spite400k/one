import { describe, expect, it } from "vitest";
import {
  buildMetaDescription,
  trimMetaDescription,
} from "@/lib/seo/buildMetaDescription";
import { makeDMMItem } from "@/__tests__/helpers/lib";

describe("buildMetaDescription", () => {
  it("trimMetaDescription clamps long text", () => {
    const long = "あ".repeat(200);
    const trimmed = trimMetaDescription(long);
    expect(trimmed.endsWith("…")).toBe(true);
    expect(trimmed.length).toBeLessThanOrEqual(155);
  });

  it("builds CTR-focused description with actress, genre, code, and review", () => {
    const desc = buildMetaDescription(
      makeDMMItem({
        title: "制服とスーツ",
        actress: ["山田花子"],
        genres: ["OL", "スーツ"],
        review_count: 12,
        review_average: 4.5,
        price: 1980,
        floor: "videoa",
        content_id: "ipzz00893",
      }),
      "動画(AV)",
    );
    expect(desc).toContain("制服とスーツ");
    expect(desc).toContain("山田花子");
    expect(desc).toContain("品番IPZZ-00893");
    expect(desc).toContain("OL");
    expect(desc).toContain("レビュー12件");
    expect(desc).toContain("1,980円");
    expect(desc).toContain("サンプル動画");
    expect(desc.length).toBeGreaterThanOrEqual(80);
    expect(desc.length).toBeLessThanOrEqual(120);
    expect(desc).not.toMatch(/^FANZA/);
  });

  it("uses立ち読み hint for comic category", () => {
    const desc = buildMetaDescription(
      makeDMMItem({
        title: "漫画タイトル",
        genres: ["恋愛"],
        floor: "comic",
      }),
      "コミック",
    );
    expect(desc).toContain("立ち読み・サンプル");
    expect(desc.length).toBeLessThanOrEqual(120);
  });

  it("prefers CTR template over long auto_summary (P1)", () => {
    const summary = "あ".repeat(90);
    const desc = buildMetaDescription(
      makeDMMItem({
        title: "作品名",
        auto_summary: summary,
        actress: ["女優A"],
        genres: ["ジャンル1"],
        content_id: "sone00111",
      }),
      "動画(AV)",
    );
    expect(desc).toContain("作品名");
    expect(desc).toContain("女優A");
    expect(desc).toContain("品番SONE-00111");
    expect(desc).not.toContain(summary.slice(0, 40));
    expect(desc.length).toBeGreaterThanOrEqual(80);
    expect(desc.length).toBeLessThanOrEqual(120);
  });

  it("builds description when no primary text", () => {
    const desc = buildMetaDescription(
      makeDMMItem({ title: "作品T", maker: "MK" }),
      "同人誌",
    );
    expect(desc).toContain("作品T");
    expect(desc).toContain("同人誌");
    expect(desc.length).toBeGreaterThanOrEqual(80);
    expect(desc.length).toBeLessThanOrEqual(120);
  });

  it("normalizes unhyphenated product_id in description", () => {
    const desc = buildMetaDescription(
      makeDMMItem({
        title: "短い",
        product_id: "gqhb00022",
        actress: ["女優B"],
      }),
      "動画(AV)",
    );
    expect(desc).toContain("品番GQHB-00022");
  });
});
