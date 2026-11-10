import { describe, expect, it } from "vitest";
import {
  normalizeWeeklySlug,
  resolveWeeklyNavDates,
  toWeeklySlug,
} from "@/lib/ranking/weeklyNav";

describe("weeklyNav", () => {
  it("toWeeklySlug zero-pads week", () => {
    expect(toWeeklySlug(2026, 3)).toBe("2026-w03");
  });

  it("normalizeWeeklySlug accepts unpadded slugs", () => {
    expect(normalizeWeeklySlug("2026-w9")).toBe("2026-w09");
    expect(normalizeWeeklySlug({ year: 2026, week: 33 })).toBe("2026-w33");
  });

  it("keeps DB prevDate and fills missing nextDate from week list", () => {
    expect(
      resolveWeeklyNavDates(
        { year: "2026", week: "10", prevDate: "2026-w09", nextDate: null },
        ["2026-w11", "2026-w10", "2026-w09"],
      ),
    ).toEqual({ prevDate: "2026-w09", nextDate: "2026-w11" });
  });

  it("derives prev/next from recentWeeks when DB fields are empty", () => {
    expect(
      resolveWeeklyNavDates(
        { year: "2026", week: "10", prevDate: null, nextDate: null },
        ["2026-w11", "2026-w10", "2026-w09", "2026-w08"],
      ),
    ).toEqual({ prevDate: "2026-w09", nextDate: "2026-w11" });
  });

  it("finds neighbors for mid-list weeks with normalized slugs", () => {
    const weeks = ["2026-w35", "2026-w34", "2026-w33", "2026-w32"];
    expect(
      resolveWeeklyNavDates(
        { year: "2026", week: "33", prevDate: null, nextDate: null },
        weeks,
      ),
    ).toEqual({ prevDate: "2026-w32", nextDate: "2026-w34" });
  });

  it("returns nulls when current week is not in the list", () => {
    expect(
      resolveWeeklyNavDates(
        { year: "2026", week: "10", prevDate: null, nextDate: null },
        ["2026-w09"],
      ),
    ).toEqual({ prevDate: null, nextDate: null });
  });
});
