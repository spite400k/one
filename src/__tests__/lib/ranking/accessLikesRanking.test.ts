import { describe, expect, it } from "vitest";
import {
  accessLikesCountLabel,
  filterValidAccessLikesItems,
} from "@/lib/ranking/accessLikesRanking";

describe("accessLikesRanking", () => {
  it("filterValidAccessLikesItems removes invalid ids", () => {
    expect(
      filterValidAccessLikesItems([
        { content_id: "none", title: "x", price: 0, count: 1, service: "s", floor: "f" },
        { content_id: "ok", title: "y", price: 0, count: 2, service: "s", floor: "f" },
      ]),
    ).toHaveLength(1);
  });

  it("accessLikesCountLabel returns labels", () => {
    expect(accessLikesCountLabel("access")).toBe("アクセス数");
    expect(accessLikesCountLabel("likes")).toBe("いいね数");
  });
});
