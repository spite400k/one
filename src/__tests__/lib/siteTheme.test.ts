import { describe, expect, it } from "vitest";
import { getSiteConfig } from "@/lib/siteConfig";
import {
  assertSiteTheme,
  DEFAULT_SITE_THEME,
  getSiteThemeStyle,
} from "@/lib/siteTheme";

describe("siteTheme", () => {
  it("builds CSS variables from site theme", () => {
    const style = getSiteThemeStyle(getSiteConfig("jukujo-av"));
    expect(style).toEqual({
      "--site-primary": "#c45c26",
      "--site-primary-hover": "#a34a1e",
      "--site-accent": "#e8a87c",
    });
  });

  it("rejects invalid hex", () => {
    expect(() =>
      assertSiteTheme({
        ...DEFAULT_SITE_THEME,
        primary: "red",
      }),
    ).toThrow(/Invalid theme.primary/);
  });

  it("gives each registered site a distinct primary", () => {
    const primaries = [
      "jukujo-av",
      "hitodzuma-av",
      "nakadashi-av",
      "kyonyu-av",
      "ntr-av",
      "chikubi-av",
    ].map((id) => getSiteConfig(id).theme.primary);
    expect(new Set(primaries).size).toBe(primaries.length);
  });
});
