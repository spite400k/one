import { beforeEach, describe, expect, it, vi } from "vitest";
import { isoYearWeek } from "@/lib/seo/isoWeek";

const { limit, order, eq, select, from } = vi.hoisted(() => {
  const limit = vi.fn();
  const order = vi.fn(() => ({ order, limit }));
  const eq = vi.fn(() => ({ order, limit }));
  const select = vi.fn(() => ({ eq }));
  const from = vi.fn(() => ({ select }));
  return { limit, order, eq, select, from };
});

vi.mock("@/lib/supabaseServer", () => ({
  supabaseServer: { from },
}));

import {
  isIndexableGenreDetail,
  isInWeeklyGenreRanking,
} from "@/lib/seo/resolveGenreIndexable";

describe("resolveGenreIndexable", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    from.mockReturnValue({ select });
    select.mockReturnValue({ eq });
    eq.mockReturnValue({ order, limit });
    order.mockReturnValue({ order, limit });
  });

  it("isInWeeklyGenreRanking returns true for a recent ranking row", async () => {
    const current = isoYearWeek(new Date());
    limit.mockResolvedValue({
      data: [{ genre_id: 4111, year: current.year, week: current.week }],
      error: null,
    });
    await expect(isInWeeklyGenreRanking(4111)).resolves.toBe(true);
    expect(from).toHaveBeenCalledWith("dmm_weekly_genre_rankings");
  });

  it("isInWeeklyGenreRanking returns false on empty, error, invalid id, or old row", async () => {
    limit.mockResolvedValue({ data: [], error: null });
    await expect(isInWeeklyGenreRanking("5019")).resolves.toBe(false);

    limit.mockResolvedValue({ data: null, error: { message: "fail" } });
    await expect(isInWeeklyGenreRanking(1)).resolves.toBe(false);

    await expect(isInWeeklyGenreRanking("abc")).resolves.toBe(false);

    limit.mockResolvedValue({
      data: [{ genre_id: 4111, year: 2020, week: 1 }],
      error: null,
    });
    await expect(isInWeeklyGenreRanking(4111)).resolves.toBe(false);
    expect(from).toHaveBeenCalledTimes(3);
  });

  it("isIndexableGenreDetail follows weekly ranking when GENRE_ACTIVE_DAYS is 0", async () => {
    const current = isoYearWeek(new Date());
    limit.mockResolvedValue({
      data: [{ genre_id: 10, year: current.year, week: current.week }],
      error: null,
    });
    await expect(isIndexableGenreDetail(10)).resolves.toBe(true);

    limit.mockResolvedValue({ data: [], error: null });
    await expect(isIndexableGenreDetail(99)).resolves.toBe(false);
  });
});
