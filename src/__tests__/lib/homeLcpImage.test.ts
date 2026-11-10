import { describe, expect, it } from "vitest";
import { getFirstCarouselLcpImageUrl } from "@/lib/homeLcpImage";
import { makeDMMItem } from "@/__tests__/helpers/lib";

describe("getFirstCarouselLcpImageUrl", () => {
  it("returns null for empty items", () => {
    expect(getFirstCarouselLcpImageUrl([])).toBeNull();
  });

  it("uses first small image from array", () => {
    const item = makeDMMItem({
      image_small_url: ["https://example.com/s1.jpg", "https://example.com/s2.jpg"] as unknown as string,
    });
    expect(getFirstCarouselLcpImageUrl([item])).toBe("https://example.com/s1.jpg");
  });

  it("uses string small url", () => {
    const item = makeDMMItem({ image_small_url: "https://example.com/s.jpg" });
    expect(getFirstCarouselLcpImageUrl([item])).toBe("https://example.com/s.jpg");
  });

  it("falls back to large url when small is empty or []", () => {
    expect(
      getFirstCarouselLcpImageUrl([
        makeDMMItem({ image_small_url: "[]", image_large_url: "https://example.com/l.jpg" }),
      ]),
    ).toBe("https://example.com/l.jpg");
  });
});
