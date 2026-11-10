import { describe, expect, it } from "vitest";
import {
  DMM_IMAGE_PLACEHOLDER,
  parseDmmImageField,
  resolveDmmImageUrl,
} from "@/lib/dmm/resolveDmmImageUrl";

describe("resolveDmmImageUrl", () => {
  it("upgrades http to https", () => {
    expect(
      parseDmmImageField("http://pics.dmm.co.jp/digital/video/foo/foopl.jpg"),
    ).toBe("https://pics.dmm.co.jp/digital/video/foo/foopl.jpg");
  });

  it("treats empty array marker as null", () => {
    expect(parseDmmImageField("[]")).toBeNull();
    expect(parseDmmImageField([])).toBeNull();
  });

  it("picks first array entry", () => {
    expect(parseDmmImageField(["http://pics.dmm.co.jp/a.jpg"])).toBe(
      "https://pics.dmm.co.jp/a.jpg",
    );
  });

  it("falls back through candidates", () => {
    expect(resolveDmmImageUrl(null, "http://pics.dmm.co.jp/b.jpg")).toBe(
      "https://pics.dmm.co.jp/b.jpg",
    );
    expect(resolveDmmImageUrl(null, null)).toBe(DMM_IMAGE_PLACEHOLDER);
  });
});
