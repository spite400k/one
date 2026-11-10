import { beforeEach, describe, expect, it, vi } from "vitest";
import { isoYearWeek } from "@/lib/seo/isoWeek";

const { eq, select, from } = vi.hoisted(() => {
  const eq = vi.fn();
  const select = vi.fn(() => ({ eq }));
  const from = vi.fn(() => ({ select }));
  return { eq, select, from };
});

vi.mock("@/lib/supabaseServer", () => ({
  supabaseServer: { from },
}));

import {
  isIndexableProduct,
  isInWeeklyRanking,
} from "@/lib/seo/resolveProductIndexable";

describe("resolveProductIndexable", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    from.mockReturnValue({ select });
    select.mockReturnValue({ eq });
  });

  it("isInWeeklyRanking returns true for a recent ranking row", async () => {
    const now = new Date();
    const current = isoYearWeek(now);
    eq.mockResolvedValue({
      data: [{ content_id: "x", year: current.year, week: current.week }],
      error: null,
    });
    await expect(isInWeeklyRanking("x")).resolves.toBe(true);
  });

  it("isInWeeklyRanking returns false for old ranking rows", async () => {
    eq.mockResolvedValue({
      data: [{ content_id: "old", year: 2020, week: 1 }],
      error: null,
    });
    await expect(isInWeeklyRanking("old")).resolves.toBe(false);
  });

  it("isInWeeklyRanking returns false on empty or error", async () => {
    eq.mockResolvedValue({ data: [], error: null });
    await expect(isInWeeklyRanking("y")).resolves.toBe(false);

    eq.mockResolvedValue({ data: null, error: { message: "fail" } });
    await expect(isInWeeklyRanking("z")).resolves.toBe(false);
  });

  it("isIndexableProduct follows the public path set", async () => {
    await expect(isIndexableProduct({ content_id: "new" }, "/videoa")).resolves.toBe(
      true,
    );
    await expect(
      isIndexableProduct({ content_id: "missing" }, "/videoa/not-in-index-set"),
    ).resolves.toBe(false);
    expect(from).not.toHaveBeenCalled();
  });
});
