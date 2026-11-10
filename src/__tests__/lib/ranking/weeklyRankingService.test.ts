import { beforeEach, describe, expect, it, vi } from "vitest";
import { chainable, mockFrom } from "@/__tests__/helpers/supabaseRouteMock";

const supabase = { from: (...args: unknown[]) => mockFrom(...args) };

import {
  resolveLatestWeeklyRanking,
  WeeklyRankingNotFoundError,
  WeeklyRankingPageFetchError,
} from "@/lib/ranking/weeklyRankingService";

describe("resolveLatestWeeklyRanking", () => {
  beforeEach(() => vi.clearAllMocks());

  it("throws NotFoundError when no ranking page exists (PGRST116)", async () => {
    mockFrom.mockReturnValueOnce(
      chainable({
        data: null,
        error: { message: "not found", code: "PGRST116" },
      }),
    );

    await expect(
      resolveLatestWeeklyRanking(supabase as never, "digital", "photo"),
    ).rejects.toBeInstanceOf(WeeklyRankingNotFoundError);
  });

  it("throws PageFetchError on unexpected database errors", async () => {
    mockFrom.mockReturnValueOnce(
      chainable({
        data: null,
        error: { message: "connection failed", code: "08006" },
      }),
    );

    await expect(
      resolveLatestWeeklyRanking(supabase as never, "digital", "videoa"),
    ).rejects.toBeInstanceOf(WeeklyRankingPageFetchError);
  });
});
