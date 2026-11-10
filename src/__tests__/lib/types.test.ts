import { describe, expect, it } from "vitest";
import { getIdParam } from "@/lib/types";

describe("getIdParam", () => {
  it("returns string param", () => {
    expect(getIdParam("abc")).toBe("abc");
  });

  it("returns first array element", () => {
    expect(getIdParam(["a", "b"])).toBe("a");
  });

  it("returns null for undefined", () => {
    expect(getIdParam(undefined)).toBeNull();
  });
});
