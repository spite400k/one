import { describe, expect, it, vi } from "vitest";
import {
  normalizeActressForRelated,
  pickRandomActressNameForRelated,
} from "@/lib/normalizeActressForRelated";

describe("normalizeActressForRelated", () => {
  it("returns null for empty input", () => {
    expect(normalizeActressForRelated(null)).toBeNull();
    expect(normalizeActressForRelated("")).toBeNull();
    expect(normalizeActressForRelated([])).toBeNull();
  });

  it("parses JSON string", () => {
    expect(normalizeActressForRelated('[{"name":"A"}]')).toEqual([{ name: "A" }]);
    expect(normalizeActressForRelated("plain")).toBe("plain");
    expect(normalizeActressForRelated("{invalid")).toBe("{invalid");
  });

  it("parses JSON in array first element", () => {
    expect(normalizeActressForRelated(['[{"name":"B"}]'])).toEqual([{ name: "B" }]);
    expect(normalizeActressForRelated(["plain"])).toEqual(["plain"]);
  });

  it("returns array unchanged when first element is not string", () => {
    const raw = [{ name: "A" }];
    expect(normalizeActressForRelated([raw])).toEqual([raw]);
  });

  it("returns raw object as-is", () => {
    const obj = { name: "C" };
    expect(normalizeActressForRelated(obj)).toBe(obj);
  });
});

describe("pickRandomActressNameForRelated", () => {
  it("returns null for empty array", () => {
    expect(pickRandomActressNameForRelated([])).toBeNull();
  });

  it("returns null for empty input", () => {
    expect(pickRandomActressNameForRelated(null)).toBeNull();
    expect(pickRandomActressNameForRelated("")).toBeNull();
  });

  it("picks from array of names", () => {
    vi.spyOn(Math, "random").mockReturnValue(0);
    expect(
      pickRandomActressNameForRelated([{ name: "A" }, { name: "B" }]),
    ).toBe("A");
  });

  it("handles string entries and JSON strings", () => {
    expect(pickRandomActressNameForRelated("  名前  ")).toBe("名前");
    expect(pickRandomActressNameForRelated('[{"name":"X"}]')).toBe("X");
    expect(pickRandomActressNameForRelated("{bad json")).toBe("{bad json");
  });

  it("handles object with name", () => {
    expect(pickRandomActressNameForRelated({ name: "Y" })).toBe("Y");
    expect(pickRandomActressNameForRelated({ name: "  " })).toBeNull();
    expect(pickRandomActressNameForRelated({ name: "" })).toBeNull();
  });

  it("returns plain string when JSON parse fails", () => {
    expect(pickRandomActressNameForRelated("[not-json")).toBe("[not-json");
  });

  it("returns null when no valid names in array", () => {
    expect(pickRandomActressNameForRelated([null, "", { name: "" }])).toBeNull();
  });

  it("returns null for unsupported entry types", () => {
    expect(pickRandomActressNameForRelated({ invalid: true })).toBeNull();
  });
});
