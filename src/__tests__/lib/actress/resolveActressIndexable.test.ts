import { beforeEach, describe, expect, it, vi } from "vitest";
import { resolveActressIndexable } from "@/lib/actress/resolveActressIndexable";
import { INDEXING_POLICY } from "@/lib/seo/indexingPolicy";
import type { DMMActress } from "@/types/dmmActress";

vi.mock("@/lib/seo/indexablePaths", () => ({
  isIndexablePublicPath: vi.fn(),
}));

import { isIndexablePublicPath } from "@/lib/seo/indexablePaths";

const LONG_AI = "あ".repeat(INDEXING_POLICY.MIN_ACTRESS_AI_CHARS);

function actress(partial: Partial<DMMActress> = {}): DMMActress {
  return {
    actress_id: 1,
    name: "テスト",
    imageURL: null,
    ai_summary: LONG_AI,
    ai_career: null,
    ai_appeal: null,
    ...partial,
  } as DMMActress;
}

describe("resolveActressIndexable", () => {
  beforeEach(() => {
    vi.mocked(isIndexablePublicPath).mockReset();
  });

  it("is false when the path is outside the public allowlist", () => {
    vi.mocked(isIndexablePublicPath).mockReturnValue(false);
    expect(
      resolveActressIndexable(
        1,
        actress(),
        Array(INDEXING_POLICY.MIN_ACTRESS_WORK_COUNT).fill({}),
      ),
    ).toBe(false);
  });

  it("is false when allowlisted but thin (few works)", () => {
    vi.mocked(isIndexablePublicPath).mockReturnValue(true);
    expect(resolveActressIndexable(1, actress(), Array(3).fill({}))).toBe(
      false,
    );
  });

  it("is true when allowlisted and not thin", () => {
    vi.mocked(isIndexablePublicPath).mockReturnValue(true);
    expect(
      resolveActressIndexable(
        1,
        actress(),
        Array(INDEXING_POLICY.MIN_ACTRESS_WORK_COUNT).fill({}),
      ),
    ).toBe(true);
  });
});
