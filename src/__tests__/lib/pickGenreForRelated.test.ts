import { describe, expect, it } from "vitest";
import { pickGenreForRelated } from "@/lib/pickGenreForRelated";

describe("pickGenreForRelated", () => {
  it("prefers site default genres that appear on the item", () => {
    const picked = pickGenreForRelated(
      ["中出し", "ふたなり", "羞恥"],
      ["ふたなり"],
      () => 0,
    );
    expect(picked).toBe("ふたなり");
  });

  it("falls back to site defaults when item has no overlap", () => {
    const picked = pickGenreForRelated(
      ["中出し", "羞恥"],
      ["ふたなり", "VTuber"],
      () => 0,
    );
    expect(picked).toBe("ふたなり");
  });

  it("picks from item genres when site has no defaults", () => {
    const picked = pickGenreForRelated(["中出し", "羞恥"], [], () => 0.9);
    expect(picked).toBe("羞恥");
  });

  it("returns null when both lists are empty", () => {
    expect(pickGenreForRelated([], [])).toBeNull();
    expect(pickGenreForRelated(null, null)).toBeNull();
  });
});
