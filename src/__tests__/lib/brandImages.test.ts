import { describe, expect, it } from "vitest";
import {
  GENERIC_BRAND_LOGO_PATH,
  GENERIC_BRAND_OG_PATH,
  getBrandFaviconPath,
  getBrandIconPath,
  getBrandLogoPath,
  getBrandOgImagePath,
  getBrandPlaceholderPath,
  getBrandPlaceholderSmallPath,
  hasCustomBrandLogo,
  hasCustomBrandOgImage,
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

  it("uses site logo and og when public assets exist", () => {
    const site = getSiteConfig("kyonyu-av");
    expect(hasCustomBrandLogo("kyonyu-av")).toBe(true);
    expect(hasCustomBrandOgImage("kyonyu-av")).toBe(true);
    expect(getBrandLogoPath(site)).toBe("/img/kyonyu-av/logo-240.webp");
    expect(getBrandOgImagePath(site)).toBe("/img/kyonyu-av/og-1200x630.webp");
  });

  it("falls back to shared logo and og when dedicated assets are missing", () => {
    const base = getSiteConfig("gyaru-videoc");
    const incomplete = { ...base, id: "site-without-brand-assets" };

    expect(hasCustomBrandLogo(incomplete.id)).toBe(false);
    expect(hasCustomBrandOgImage(incomplete.id)).toBe(false);
    expect(getBrandLogoPath(incomplete)).toBe(GENERIC_BRAND_LOGO_PATH);
    expect(getBrandOgImagePath(incomplete)).toBe(GENERIC_BRAND_OG_PATH);
    expect(GENERIC_BRAND_LOGO_PATH).toBe("/img/shared/logo-240.webp");
    expect(GENERIC_BRAND_OG_PATH).toBe("/img/shared/og-1200x630.webp");
  });
});
