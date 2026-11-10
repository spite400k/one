import { describe, expect, it } from "vitest";
import {
  formatWeeklyRankingLabel,
  formatWeeklyRankingLabelFromSlug,
  formatWeeklyRankingTitle,
} from "@/lib/formatWeeklyRankingLabel";

describe("formatWeeklyRankingLabel", () => {
  it("converts ISO week to month-week label", () => {
    expect(formatWeeklyRankingLabel(2026, 23)).toBe("6月1週目");
    expect(formatWeeklyRankingLabel(2026, 24)).toBe("6月2週目");
    expect(formatWeeklyRankingLabel("2026", "01")).toBe("1月1週目");
  });

  it("formats slug labels", () => {
    expect(formatWeeklyRankingLabelFromSlug("2026-w23")).toBe("6月1週目");
    expect(formatWeeklyRankingLabelFromSlug("invalid")).toBeNull();
  });

  it("builds ranking title", () => {
    expect(formatWeeklyRankingTitle(2026, 23)).toBe("6月1週目ランキング");
  });
});
