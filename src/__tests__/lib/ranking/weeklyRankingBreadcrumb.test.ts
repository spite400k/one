import { describe, expect, it } from "vitest";
import { buildWeeklyRankingBreadcrumbList } from "@/lib/ranking/weeklyRankingBreadcrumb";

describe("buildWeeklyRankingBreadcrumbList", () => {
  it("uses weekly hub as the floor crumb (no /ranking/{floor} dead URL)", () => {
    const json = buildWeeklyRankingBreadcrumbList(
      "https://www.fanzaportal.com",
      "videoa",
      "動画(AV)",
    );
    expect(json.itemListElement).toEqual([
      {
        "@type": "ListItem",
        position: 1,
        name: "ランキング",
        item: "https://www.fanzaportal.com/ranking",
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "動画(AV)週間",
        item: "https://www.fanzaportal.com/ranking/videoa/weekly",
      },
    ]);
  });

  it("appends the dated week as a third crumb", () => {
    const json = buildWeeklyRankingBreadcrumbList(
      "https://www.fanzaportal.com/",
      "comic",
      "コミック",
      { name: "2026年41週目", path: "/ranking/comic/weekly/2026-w41" },
    );
    expect(json.itemListElement).toHaveLength(3);
    expect(json.itemListElement[1]?.item).toBe(
      "https://www.fanzaportal.com/ranking/comic/weekly",
    );
    expect(json.itemListElement[2]).toEqual({
      "@type": "ListItem",
      position: 3,
      name: "2026年41週目",
      item: "https://www.fanzaportal.com/ranking/comic/weekly/2026-w41",
    });
  });
});
