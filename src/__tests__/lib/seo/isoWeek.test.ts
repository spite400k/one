import { describe, expect, it } from "vitest";
import {
  isIndexableArchiveDate,
  isWithinLookbackWeeks,
  isoYearWeek,
  mondayOfIsoWeek,
  parseIsoWeekSlug,
} from "@/lib/seo/isoWeek";

describe("isoWeek", () => {
  it("parses year-week slugs", () => {
    expect(parseIsoWeekSlug("2026-w08")).toEqual({ year: 2026, week: 8 });
    expect(parseIsoWeekSlug("2026-8")).toEqual({ year: 2026, week: 8 });
    expect(parseIsoWeekSlug("nope")).toBeNull();
    expect(parseIsoWeekSlug("2026-w99")).toBeNull();
  });

  it("computes ISO year-week for a known Thursday", () => {
    expect(isoYearWeek(new Date("2026-01-01T00:00:00Z"))).toEqual({
      year: 2026,
      week: 1,
    });
  });

  it("returns Monday of an ISO week", () => {
    const monday = mondayOfIsoWeek(2026, 1);
    expect(monday.toISOString().startsWith("2025-12-29")).toBe(true);
  });

  it("accepts weeks inside the lookback window", () => {
    const now = new Date("2026-08-17T00:00:00Z");
    const current = isoYearWeek(now);
    expect(isWithinLookbackWeeks(current.year, current.week, 4, now)).toBe(true);
    expect(isWithinLookbackWeeks(2024, 1, 4, now)).toBe(false);
    expect(isWithinLookbackWeeks("x", 1, 4, now)).toBe(false);
  });

  it("isIndexableArchiveDate uses the lookback window", () => {
    const now = new Date("2026-08-17T00:00:00Z");
    const current = isoYearWeek(now);
    const slug = `${current.year}-w${String(current.week).padStart(2, "0")}`;
    expect(isIndexableArchiveDate(slug, 4, now)).toBe(true);
    expect(isIndexableArchiveDate("2024-w01", 4, now)).toBe(false);
  });
});
