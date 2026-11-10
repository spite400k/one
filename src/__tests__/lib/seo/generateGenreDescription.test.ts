import { describe, expect, it } from "vitest";
import { generateGenreDescription } from "@/lib/seo/generateGenreDescription";

describe("generateGenreDescription", () => {
  it("includes tendencies when provided", () => {
    const desc = generateGenreDescription({
      genreName: "ジャンルA",
      categoryLabel: "動画",
      tendencies: ["特徴1", "特徴2"],
      targetUsers: "ファン",
    });
    expect(desc).toContain("特徴1、特徴2");
    expect(desc).toContain("ファン");
  });

  it("uses default text when tendencies empty", () => {
    const desc = generateGenreDescription({
      genreName: "ジャンルB",
      categoryLabel: "コミック",
    });
    expect(desc).toContain("作品ごとに異なる演出");
    expect(desc).toContain("幅広いユーザー");
  });
});
