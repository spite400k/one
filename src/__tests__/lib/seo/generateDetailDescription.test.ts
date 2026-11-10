import { describe, expect, it } from "vitest";
import { generateDetailDescription } from "@/lib/seo/generateDetailDescription";
import { makeDMMItem } from "@/__tests__/helpers/lib";

describe("generateDetailDescription", () => {
  it.each([
    ["comic", "電子コミック"],
    ["digital_doujin", "同人コミック"],
    ["videoa", "女優主演"],
    ["videoc", "素人動画"],
    ["unknown", "取り扱われている作品"],
  ] as const)("generates description for floor %s", (floor, keyword) => {
    const desc = generateDetailDescription(
      makeDMMItem({
        floor,
        title: "作品名",
        maker: "メーカー",
        genres: ["G1", "G2"],
        price: 1000,
      }),
    );
    expect(desc).toContain("作品名");
    expect(desc).toContain(keyword);
  });

  it("uses list_price when price is missing", () => {
    const desc = generateDetailDescription(
      makeDMMItem({ floor: "comic", price: undefined, list_price: 500 }),
    );
    expect(desc).toContain("500");
  });

  it("handles missing price", () => {
    const desc = generateDetailDescription(
      makeDMMItem({ floor: "comic", price: undefined, list_price: undefined }),
    );
    expect(desc).toContain("公式配信ページ");
  });

  it("includes actress names, release date, and reviews for videoa", () => {
    const desc = generateDetailDescription(
      makeDMMItem({
        floor: "videoa",
        title: "作品V",
        maker: "メーカーV",
        actress: JSON.stringify([{ id: 1, name: "女優A" }, { id: 2, name: "女優B" }]),
        release_date: "2024-06-01T00:00:00Z",
        review_count: 12,
        review_average: 4.5,
        series: "シリーズX",
        auto_point: "テンポの良い展開",
      }),
    );
    expect(desc).toContain("出演は女優A・女優B");
    expect(desc).toContain("2024年6月1日");
    expect(desc).toContain("4.5点");
    expect(desc).toContain("12件");
    expect(desc).toContain("シリーズX");
    expect(desc).toContain("テンポの良い展開");
  });
});
