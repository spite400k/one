import { describe, expect, it } from "vitest";
import {
  ACTRESS_IMAGE_PLACEHOLDER,
  isBrokenActressS3Url,
  normalizeActressImageUrl,
  resolveActressImageUrl,
} from "@/lib/actress/resolveActressImageUrl";

describe("resolveActressImageUrl", () => {
  it("upgrades DMM http URLs to https", () => {
    expect(
      normalizeActressImageUrl(
        "http://pics.dmm.co.jp/mono/actjpgs/sample.jpg",
      ),
    ).toBe("https://pics.dmm.co.jp/mono/actjpgs/sample.jpg");
    expect(
      normalizeActressImageUrl(
        "http://ebook-assets.dmm.co.jp/sample.jpg",
      ),
    ).toBe("https://ebook-assets.dmm.co.jp/sample.jpg");
  });

  it("detects broken public S3 URLs", () => {
    expect(
      isBrokenActressS3Url(
        "https://fanza-images-portal.s3.ap-northeast-1.amazonaws.com/actress/1008887.jpg",
      ),
    ).toBe(true);
  });

  it("routes broken S3 URLs through the image proxy", () => {
    expect(
      resolveActressImageUrl(
        "https://fanza-images-portal.s3.ap-northeast-1.amazonaws.com/actress/1008887.jpg",
        1008887,
      ),
    ).toBe("/api/dmm/actress/1008887/image");
  });

  it("keeps valid external URLs as-is", () => {
    expect(
      resolveActressImageUrl(
        "https://pics.dmm.co.jp/mono/actjpgs/sample.jpg",
        1,
      ),
    ).toBe("https://pics.dmm.co.jp/mono/actjpgs/sample.jpg");
  });

  it("falls back to proxy when image is missing", () => {
    expect(resolveActressImageUrl(null, 123)).toBe(
      "/api/dmm/actress/123/image",
    );
  });

  it("falls back to placeholder when id is missing", () => {
    expect(resolveActressImageUrl(null)).toBe(ACTRESS_IMAGE_PLACEHOLDER);
  });
});
