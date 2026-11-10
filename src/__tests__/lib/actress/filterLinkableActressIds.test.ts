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

vi.mock("@/lib/actress/fetchActressWorks", () => ({
  fetchActressWorks: vi.fn(),
}));

import { fetchActressWorks } from "@/lib/actress/fetchActressWorks";
import { filterLinkableActressIds } from "@/lib/actress/filterLinkableActressIds";
import { INDEXING_POLICY } from "@/lib/seo/indexingPolicy";

const LONG_AI = "あ".repeat(INDEXING_POLICY.MIN_ACTRESS_AI_CHARS);

describe("filterLinkableActressIds", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    from.mockReturnValue({ select });
    select.mockReturnValue({ in: inFn });
  });

  it("returns empty for empty or invalid ids", async () => {
    await expect(filterLinkableActressIds([])).resolves.toEqual([]);
    await expect(filterLinkableActressIds(["x", -1])).resolves.toEqual([]);
    expect(from).not.toHaveBeenCalled();
  });

  it("keeps actresses with AI and enough works", async () => {
    inFn.mockResolvedValue({
      data: [
        {
          actress_id: 1,
          ai_summary: LONG_AI,
          ai_career: null,
          ai_appeal: null,
        },
        {
          actress_id: 2,
          ai_summary: null,
          ai_career: null,
          ai_appeal: null,
        },
        {
          actress_id: 3,
          ai_summary: LONG_AI,
          ai_career: null,
          ai_appeal: null,
        },
      ],
      error: null,
    });
    vi.mocked(fetchActressWorks).mockImplementation(async (id) => {
      if (Number(id) === 1) {
        return Array.from({ length: INDEXING_POLICY.MIN_ACTRESS_WORK_COUNT }, (_, i) => ({
          id: String(i),
          content_id: `c${i}`,
          floor: "videoa",
          title: "t",
          image_large_url: null,
        }));
      }
      return [{ id: "1", content_id: "c", floor: "videoa", title: "t", image_large_url: null }];
    });

    await expect(filterLinkableActressIds([1, 2, 3, 1])).resolves.toEqual([1]);
  });

  it("returns empty on DB error", async () => {
    inFn.mockResolvedValue({ data: null, error: { message: "fail" } });
    await expect(filterLinkableActressIds([10])).resolves.toEqual([]);
  });
});
