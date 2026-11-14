import { describe, expect, it } from "vitest";
import {
  getBrandFaviconPath,
  getBrandIconPath,
  getBrandPlaceholderPath,
  getBrandPlaceholderSmallPath,
} from "@/lib/brandImages";
import { getSiteConfig } from "@/lib/siteConfig";

describe("brandImages", () => {
  it("reads kyonyu-av brand asset paths from site config", () => {
    const site = getSiteConfig("kyonyu-av");
    expect(getBrandPlaceholderPath(site)).toBe(
      "/img/kyonyu-av/placeholder-240.webp",
    );
    expect(getBrandPlaceholderSmallPath(site)).toBe(
      "/img/kyonyu-av/placeholder-120.webp",
    );
    expect(getBrandFaviconPath(site)).toBe("/img/kyonyu-av/favicon-32.png");
    expect(getBrandIconPath(site)).toBe("/img/kyonyu-av/icon.png");
  });
});
