import { describe, expect, it } from "vitest";
import { buildActressProfileDocumentTitle } from "@/lib/seo/buildActressProfileDocumentTitle";

describe("buildActressProfileDocumentTitle", () => {
  it("puts Japanese query keywords first with work count and sample CTA", () => {
    const title = buildActressProfileDocumentTitle("山田花子", {
      workCount: 12,
      topWorkTitle: "人気作品タイトル",
    });
    expect(title.startsWith("山田花子のAV出演動画")).toBe(true);
    expect(title).toContain("12本");
    expect(title).toContain("サンプル");
    expect(title.indexOf("山田花子")).toBeLessThan(20);
    expect(title.endsWith("｜巨乳AVナビ")).toBe(true);
  });

  it("keeps brand suffix only at the end", () => {
    const title = buildActressProfileDocumentTitle("とても長い女優名テスト用サンプルデータ", {
      workCount: 5,
    });
    expect(title).toContain("巨乳AVナビ");
    expect(title).not.toContain("（FANZA）");
    expect(title.startsWith("とても長い女優名")).toBe(true);
  });

  it("extends short names without FANZA in the middle", () => {
    const title = buildActressProfileDocumentTitle("A");
    expect(title).toContain("A");
    expect(title).toContain("AV出演動画");
    expect(title).toContain("巨乳AVナビ");
    expect(title).not.toContain("（FANZA）");
  });

  it("falls back when work count is zero", () => {
    const title = buildActressProfileDocumentTitle("女優名", { workCount: 0 });
    expect(title).toContain("AV出演動画・作品一覧");
    expect(title.startsWith("女優名のAV出演動画")).toBe(true);
  });

  it("avoids mid-word work quotes on thin pages (P0 actress/1103660)", () => {
    const title = buildActressProfileDocumentTitle("里海ゆうひ", {
      workCount: 1,
      topWorkTitle: "初撮り六十路妻ドキュメント 里海ゆうひ",
    });
    expect(title.startsWith("里海ゆうひのAV出演動画")).toBe(true);
    expect(title).toContain("1本");
    expect(title).not.toContain("…");
    expect(title).not.toMatch(/「[^」]*…」/);
    expect(title.endsWith("｜巨乳AVナビ")).toBe(true);
    expect(title.length).toBeLessThanOrEqual(58);
  });

  it("prefers sample CTA over weak top-work quotes (CTR pages)", () => {
    const nagisa = buildActressProfileDocumentTitle("凪ひかる", {
      workCount: 18,
      topWorkTitle: "【VR】超豪華S1専属女優27名×大ボリューム",
    });
    expect(nagisa).toContain("凪ひかるのAV出演動画");
    expect(nagisa).toContain("18本");
    expect(nagisa).toContain("サンプル");
    expect(nagisa.length).toBeLessThanOrEqual(58);

    const hoshino = buildActressProfileDocumentTitle("星乃莉子", {
      workCount: 9,
      topWorkTitle: "星乃莉子",
    });
    expect(hoshino).toContain("サンプル");
    expect(hoshino).not.toContain("「星乃莉子」");
  });

  it("matches 本郷愛 av intent with AV keyword and length budget", () => {
    const title = buildActressProfileDocumentTitle("本郷愛", {
      workCount: 40,
      topWorkTitle: "本郷愛 引退 S1全19作コンプリート",
    });
    expect(title.startsWith("本郷愛のAV出演動画")).toBe(true);
    expect(title).toContain("サンプル");
    expect(title.endsWith("｜巨乳AVナビ")).toBe(true);
    expect(title.length).toBeLessThanOrEqual(58);
  });
});
