import { describe, expect, it } from "vitest";
import {
  GENERIC_BRAND_LOGO_PATH,
  getBrandFaviconPath,
  getBrandIconPath,
  getBrandLogoPath,
  getBrandPlaceholderPath,
  getBrandPlaceholderSmallPath,
  hasCustomBrandLogo,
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

  it("uses site logo when public/img/<id>/logo-240.webp exists", () => {
    const site = getSiteConfig("kyonyu-av");
    expect(hasCustomBrandLogo("kyonyu-av")).toBe(true);
    expect(getBrandLogoPath(site)).toBe("/img/kyonyu-av/logo-240.webp");
  });

  it("falls back to shared logo when dedicated logo is missing", () => {
    const site = getSiteConfig("gyaru-videoc");
    expect(hasCustomBrandLogo("gyaru-videoc")).toBe(false);
    expect(getBrandLogoPath(site)).toBe(GENERIC_BRAND_LOGO_PATH);
    expect(GENERIC_BRAND_LOGO_PATH).toBe("/img/shared/logo-240.webp");
  });
});
