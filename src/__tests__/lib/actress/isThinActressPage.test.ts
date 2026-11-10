import { describe, expect, it } from "vitest";
import { isThinActressPage } from "@/lib/actress/isThinActressPage";
import type { DMMActress } from "@/types/dmmActress";
import type { ActressWork } from "@/lib/actress/fetchActressWorks";
import { INDEXING_POLICY } from "@/lib/seo/indexingPolicy";

const LONG_AI = "あ".repeat(INDEXING_POLICY.MIN_ACTRESS_AI_CHARS);

function actress(overrides: Partial<DMMActress> = {}): DMMActress {
  return {
    actress_id: "1",
    name: "Test",
    ...overrides,
  };
}

function works(n: number): ActressWork[] {
  return Array.from({ length: n }, (_, i) => ({
    id: `id${i}`,
    content_id: `c${i}`,
    floor: "videoa",
    title: `t${i}`,
    image_large_url: null,
  }));
}

describe("isThinActressPage", () => {
  it("is thin without AI content", () => {
    expect(
      isThinActressPage(
        actress(),
        works(INDEXING_POLICY.MIN_ACTRESS_WORK_COUNT),
      ),
    ).toBe(true);
  });

  it("is thin with AI but below work threshold", () => {
    expect(
      isThinActressPage(
        actress({ ai_summary: LONG_AI }),
        works(INDEXING_POLICY.MIN_ACTRESS_WORK_COUNT - 1),
      ),
    ).toBe(true);
  });

  it("is not thin with AI and enough works", () => {
    expect(
      isThinActressPage(
        actress({ ai_summary: LONG_AI }),
        works(INDEXING_POLICY.MIN_ACTRESS_WORK_COUNT),
      ),
    ).toBe(false);
  });
});
