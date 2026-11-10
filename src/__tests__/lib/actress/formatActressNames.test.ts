import { describe, expect, it } from "vitest";
import { formatActressNames } from "@/lib/actress/formatActressNames";

describe("formatActressNames", () => {
  it("extracts name from object array", () => {
    expect(
      formatActressNames([
        { id: 1112139, name: "白石るな", ruby: "しらいしるな" },
      ]),
    ).toBe("白石るな");
  });

  it("extracts name from JSON string of object array", () => {
    expect(
      formatActressNames(
        '[{"id":1112139,"name":"白石るな","ruby":"しらいしるな"}]',
      ),
    ).toBe("白石るな");
  });

  it("keeps plain string names and string arrays", () => {
    expect(formatActressNames("山田花子")).toBe("山田花子");
    expect(formatActressNames(["A", "B"])).toBe("A・B");
  });

  it("does not leak raw JSON into the result", () => {
    const result = formatActressNames(
      '[{"id":1,"name":"テスト","ruby":"てすと"}]',
    );
    expect(result).toBe("テスト");
    expect(result).not.toContain("{");
    expect(result).not.toContain("id");
  });
});
