import { describe, expect, it } from "vitest";
import { parseActressIds } from "@/lib/actress/parseActressIds";

describe("parseActressIds", () => {
  it("parses comma-separated ids", () => {
    expect(parseActressIds("101,202,303")).toEqual([101, 202, 303]);
  });

  it("parses ids embedded in text", () => {
    expect(parseActressIds("[101, 202]")).toEqual([101, 202]);
  });

  it("deduplicates ids", () => {
    expect(parseActressIds("10,10,20")).toEqual([10, 20]);
  });

  it("returns empty for invalid input", () => {
    expect(parseActressIds(null)).toEqual([]);
    expect(parseActressIds("")).toEqual([]);
    expect(parseActressIds("abc")).toEqual([]);
  });
});
