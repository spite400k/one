import { describe, expect, it } from "vitest";
import {
  getGridType,
  getItemDetailHref,
  getServiceFloorFromSegment,
  isProductRankingFloor,
  typeMapping,
} from "@/lib/typeMapping";

describe("typeMapping", () => {
  it("maps service/floor to grid type", () => {
    expect(getGridType("digital", "videoa")).toBe("digital_videoa");
    expect(getGridType("unknown", "x")).toBeNull();
  });

  it("maps segment to service/floor", () => {
    expect(getServiceFloorFromSegment("videoa")).toEqual({
      service: "digital",
      floor: "videoa",
    });
    expect(getServiceFloorFromSegment("unknown")).toBeNull();
  });

  it("treats actress as non-product ranking floor", () => {
    expect(isProductRankingFloor("videoa")).toBe(true);
    expect(isProductRankingFloor("actress")).toBe(false);
    expect(isProductRankingFloor("unknown")).toBe(false);
  });

  it("has expected href for each type", () => {
    expect(typeMapping.digital_videoa.href).toBe("/videoa");
    expect(typeMapping.ebook_comic.href).toBe("/comic");
    expect(typeMapping.ebook_photo.href).toBe("/photo");
    expect(getGridType("ebook", "photo")).toBe("ebook_photo");
    expect(getServiceFloorFromSegment("photo")).toEqual({
      service: "ebook",
      floor: "photo",
    });
  });

  describe("getItemDetailHref", () => {
    it("builds absolute detail paths from service/floor", () => {
      expect(getItemDetailHref("digital", "videoa", "odin_0117")).toBe(
        "/videoa/odin_0117",
      );
      expect(getItemDetailHref("ebook", "comic", "abc")).toBe("/comic/abc");
    });

    it("falls back to floor-only when service is missing or unknown", () => {
      expect(getItemDetailHref(undefined, "photo", "p1")).toBe("/photo/p1");
      expect(getItemDetailHref("wrong", "videoc", "v1")).toBe("/videoc/v1");
    });

    it("returns null instead of relative undefined/... paths", () => {
      expect(getItemDetailHref(undefined, undefined, "odin_0117")).toBeNull();
      expect(getItemDetailHref("digital", "unknown", "odin_0117")).toBeNull();
      expect(getItemDetailHref("digital", "videoa", null)).toBeNull();
    });
  });
});
