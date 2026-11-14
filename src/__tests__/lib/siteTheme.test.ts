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
      "--site-primary": "#f59e0b",
      "--site-primary-hover": "#d97706",
      "--site-accent": "#fde68a",
      "--site-bg": "#3d2a12",
      "--site-surface": "#543a1a",
      "--background": "#3d2a12",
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

  it("gives each registered site a distinct primary and background", () => {
    const ids = [
      "jukujo-av",
      "hitodzuma-av",
      "nakadashi-av",
      "kyonyu-av",
      "ntr-av",
      "chikubi-av",
    ];
    const primaries = ids.map((id) => getSiteConfig(id).theme.primary);
    const backgrounds = ids.map((id) => getSiteConfig(id).theme.background);
    expect(new Set(primaries).size).toBe(primaries.length);
    expect(new Set(backgrounds).size).toBe(backgrounds.length);
  });
});
