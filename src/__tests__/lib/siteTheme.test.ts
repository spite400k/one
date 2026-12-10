import { describe, expect, it } from "vitest";
import { getSiteConfig, listRegisteredSiteIds } from "@/lib/siteConfig";
import {
  assertSiteTheme,
  DEFAULT_SITE_THEME,
  getSiteAppearance,
  getSiteHoverSurface,
  getSiteThemeStyle,
} from "@/lib/siteTheme";

describe("siteTheme", () => {
  it("builds CSS variables from site theme", () => {
    const style = getSiteThemeStyle(getSiteConfig("jukujo-av"));
    expect(style).toMatchObject({
      "--site-primary": "#f59e0b",
      "--site-primary-hover": "#d97706",
      "--site-accent": "#fde68a",
      "--site-bg": "#3d2a12",
      "--site-surface": "#543a1a",
      "--site-fg": "#f5f5f5",
      "--site-muted": "#a3a3a3",
      "--background": "#3d2a12",
      "--foreground": "#f5f5f5",
      backgroundColor: "#3d2a12",
      color: "#f5f5f5",
    });
  });

  it("builds light appearance tokens for videoc/comic sites", () => {
    const site = getSiteConfig("futanari-comic");
    expect(getSiteAppearance(site)).toBe("light");
    const style = getSiteThemeStyle(site);
    expect(style["--site-bg" as string]).toBe("#faf0f2");
    expect(style["--site-surface" as string]).toBe("#ffffff");
    expect(style["--site-fg" as string]).toBe("#171717");
    expect(style["--foreground" as string]).toBe("#171717");
    expect(style["--site-muted" as string]).toBe("#57534e");
    expect(style["--site-hover" as string]).toBe(getSiteHoverSurface(site));
    expect(style["--site-hover" as string]).not.toBe("#e7e5e4");
    expect(style.backgroundColor).toBe("#faf0f2");
    expect(style.color).toBe("#171717");
  });

  it("derives light hover from primary tint (no gray surface)", () => {
    const holo = getSiteConfig("hololive-doujin");
    const comic = getSiteConfig("futanari-comic");
    const holoHover = getSiteHoverSurface(holo);
    const comicHover = getSiteHoverSurface(comic);

    expect(holoHover).toMatch(/^#[0-9a-f]{6}$/);
    expect(comicHover).toMatch(/^#[0-9a-f]{6}$/);
    expect(holoHover).not.toBe("#e7e5e4");
    expect(comicHover).not.toBe("#e7e5e4");
    expect(holoHover).not.toBe(comicHover);
    expect(getSiteHoverSurface(getSiteConfig("jukujo-av"))).toBe("#262626");
  });

  it("defaults AV sites to dark appearance", () => {
    expect(getSiteAppearance(getSiteConfig("jukujo-av"))).toBe("dark");
    expect(getSiteAppearance(getSiteConfig("kyonyu-av"))).toBe("dark");
  });

  it("rejects invalid hex", () => {
    expect(() =>
      assertSiteTheme({
        ...DEFAULT_SITE_THEME,
        primary: "red",
      }),
    ).toThrow(/Invalid theme.primary/);
  });

  it("rejects invalid appearance", () => {
    expect(() =>
      assertSiteTheme({
        ...DEFAULT_SITE_THEME,
        appearance: "neon" as "light",
      }),
    ).toThrow(/Invalid theme.appearance/);
  });

  it("gives each registered site a distinct primary and background", () => {
    const ids = listRegisteredSiteIds();
    const primaries = ids.map((id) => getSiteConfig(id).theme.primary);
    const backgrounds = ids.map((id) => getSiteConfig(id).theme.background);
    expect(new Set(primaries).size).toBe(primaries.length);
    expect(new Set(backgrounds).size).toBe(backgrounds.length);
  });

  it("marks videoc and comic sites as light", () => {
    const lightIds = listRegisteredSiteIds().filter(
      (id) => id.endsWith("-videoc") || id.endsWith("-comic"),
    );
    expect(lightIds.length).toBeGreaterThan(0);
    for (const id of lightIds) {
      expect(getSiteConfig(id).theme.appearance).toBe("light");
    }
  });
});
