import { describe, expect, it } from "vitest";
import {
  RANKING_HUB_DISPLAY_FLOORS,
  RANKING_HUB_FLOORS,
  RANKING_HUB_WEEKLY_UI_FLOORS,
  isWeeklyRankingUiFloor,
  rankingAccessHref,
  rankingLikesHref,
  rankingWeeklyHref,
} from "@/lib/ranking/rankingHubLinks";
import { getSiteRankingDisplayFloors } from "@/lib/ranking/siteRankingScope";

describe("rankingHubLinks", () => {
  it("builds valid hub paths", () => {
    expect(rankingAccessHref("videoa")).toBe("/ranking/videoa/access");
    expect(rankingLikesHref("comic")).toBe("/ranking/comic/likes");
    expect(rankingWeeklyHref("digital_doujin")).toBe("/ranking/digital_doujin/weekly");
    expect(rankingWeeklyHref("photo")).toBe("/ranking/photo/access");
  });

  it("covers main site floors", () => {
    expect(RANKING_HUB_FLOORS.map((f) => f.floor)).toEqual([
      "videoa",
      "videoc",
      "comic",
      "photo",
      "digital_doujin",
    ]);
  });

  it("excludes photo from weekly UI floors", () => {
    expect(isWeeklyRankingUiFloor("photo")).toBe(false);
    expect(isWeeklyRankingUiFloor("videoa")).toBe(true);
    expect(RANKING_HUB_WEEKLY_UI_FLOORS.map((f) => f.floor)).toEqual([
      "videoa",
      "videoc",
      "comic",
      "digital_doujin",
    ]);
    expect(RANKING_HUB_DISPLAY_FLOORS.map((f) => f.floor)).toEqual([
      "videoa",
      "videoc",
      "comic",
      "digital_doujin",
    ]);
  });

  it("site display floors follow features.floors (default kyonyu-av)", () => {
    expect(getSiteRankingDisplayFloors().map((f) => f.floor)).toEqual(["videoa"]);
  });
});
