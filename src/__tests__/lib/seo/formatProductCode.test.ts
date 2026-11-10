import { describe, expect, it } from "vitest";
import { formatProductCode } from "@/lib/seo/formatProductCode";

describe("formatProductCode", () => {
  it("prefers product_id when already hyphenated", () => {
    expect(
      formatProductCode({ content_id: "ipzz00893", product_id: "IPZZ-00893" }),
    ).toBe("IPZZ-00893");
  });

  it("normalizes unhyphenated product_id (P0 gqhb00022)", () => {
    expect(
      formatProductCode({ content_id: "gqhb00022", product_id: "gqhb00022" }),
    ).toBe("GQHB-00022");
    expect(
      formatProductCode({ content_id: "ipzz00143", product_id: "ipzz00143" }),
    ).toBe("IPZZ-00143");
  });

  it("formats simple content_id as letter-digit code", () => {
    expect(formatProductCode({ content_id: "ipzz00893" })).toBe("IPZZ-00893");
    expect(formatProductCode({ content_id: "sone00111" })).toBe("SONE-00111");
  });

  it("uppercases complex content_id without forcing hyphen", () => {
    expect(formatProductCode({ content_id: "h_1127vosf00012" })).toBe(
      "H_1127VOSF00012",
    );
  });

  it("returns null for empty ids", () => {
    expect(formatProductCode({ content_id: "" })).toBeNull();
    expect(formatProductCode({ content_id: "  ", product_id: " " })).toBeNull();
  });
});
