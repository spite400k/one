import { beforeEach, describe, expect, it, vi } from "vitest";

const { inFn, select, from } = vi.hoisted(() => {
  const inFn = vi.fn();
  const select = vi.fn(() => ({ in: inFn }));
  const from = vi.fn(() => ({ select }));
  return { inFn, select, from };
});

vi.mock("@/lib/supabaseServer", () => ({
  supabaseServer: { from },
}));

import { filterLinkableGenreIds } from "@/lib/seo/filterLinkableGenreIds";
import { isoYearWeek } from "@/lib/seo/isoWeek";

describe("filterLinkableGenreIds", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    from.mockReturnValue({ select });
    select.mockReturnValue({ in: inFn });
  });

  it("returns empty for empty ids", async () => {
    await expect(filterLinkableGenreIds([])).resolves.toEqual([]);
    expect(from).not.toHaveBeenCalled();
  });

  it("returns weekly-ranked genre ids only", async () => {
    const current = isoYearWeek(new Date());
    inFn.mockResolvedValue({
      data: [
        { genre_id: 10, year: current.year, week: current.week },
        { genre_id: 10, year: current.year, week: current.week },
        { genre_id: 20, year: current.year, week: current.week },
        { genre_id: 30, year: 2020, week: 1 },
      ],
      error: null,
    });
    await expect(filterLinkableGenreIds([10, 20, 30, "x"])).resolves.toEqual([
      10, 20,
    ]);
    expect(from).toHaveBeenCalledWith("dmm_weekly_genre_rankings");
  });

  it("returns empty on DB error", async () => {
    inFn.mockResolvedValue({ data: null, error: { message: "fail" } });
    await expect(filterLinkableGenreIds([1])).resolves.toEqual([]);
  });
});
