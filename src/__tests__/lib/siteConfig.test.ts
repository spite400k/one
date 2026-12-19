import { readFileSync } from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  DEFAULT_SITE_ID,
  getBrandTitle,
  getSiteConfig,
  isFloorAllowed,
  listRegisteredSiteIds,
  mergeDefaultGenres,
  resolveConfiguredSiteId,
  resolveSiteId,
} from "@/lib/siteConfig";

describe("siteConfig", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("defaults SITE_ID to kyonyu-av", () => {
    vi.stubEnv("SITE_ID", "");
    vi.stubEnv("NEXT_PUBLIC_SITE_ID", "");
    expect(resolveSiteId({} as unknown as NodeJS.ProcessEnv)).toBe(
      DEFAULT_SITE_ID,
    );
  });

  it("prefers NEXT_PUBLIC_SITE_ID over SITE_ID", () => {
    expect(
      resolveSiteId({
        NEXT_PUBLIC_SITE_ID: "kyonyu-av",
        SITE_ID: "other",
      } as unknown as NodeJS.ProcessEnv),
    ).toBe("kyonyu-av");
  });

  it("reads NEXT_PUBLIC_SITE_ID from process.env when called with no override", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_ID", "hitodzuma-av");
    vi.stubEnv("SITE_ID", "kyonyu-av");
    expect(resolveSiteId()).toBe("hitodzuma-av");
    expect(getSiteConfig().filters.defaultGenreNames).toEqual(["人妻・主婦"]);
  });

  it("returns null for access logs when site id is missing or unknown", () => {
    expect(resolveConfiguredSiteId({} as unknown as NodeJS.ProcessEnv)).toBeNull();
    expect(
      resolveConfiguredSiteId({
        SITE_ID: "not-a-site",
      } as unknown as NodeJS.ProcessEnv),
    ).toBeNull();
  });

  it("returns the registered site id for access logs", () => {
    expect(
      resolveConfiguredSiteId({
        NEXT_PUBLIC_SITE_ID: "jukujo-av",
        SITE_ID: "kyonyu-av",
      } as unknown as NodeJS.ProcessEnv),
    ).toBe("jukujo-av");
  });

  it("references process.env.NEXT_PUBLIC_SITE_ID directly so the client bundle can inline it", () => {
    const source = readFileSync(
      path.join(process.cwd(), "src/lib/siteConfig.ts"),
      "utf8",
    );
    expect(source).toContain("process.env.NEXT_PUBLIC_SITE_ID");
  });

  it("loads kyonyu-av config with 巨乳 default genre", () => {
    const config = getSiteConfig("kyonyu-av");
    expect(config.id).toBe("kyonyu-av");
    expect(config.brand.name).toBe("巨乳AVナビ");
    expect(config.dmm.gridType).toBe("digital_videoa");
    expect(config.dmm.homeIsListing).toBe(true);
    expect(config.filters.defaultGenreNames).toEqual(["巨乳"]);
    expect(config.filters.lockGenreFilter).toBe(true);
    expect(config.features.floors).toEqual(["digital_videoa"]);
    expect(config.features.showGenreIndex).toBe(false);
  });

  it("hides floor-common genre index on all registered specialty sites", () => {
    for (const id of listRegisteredSiteIds()) {
      expect(getSiteConfig(id).features.showGenreIndex).toBe(false);
    }
  });

  it("shares google-site-verification across all mass-produced sites", () => {
    const token = "E2DRjlG21euHIybTq8NkbPLeqnwggWCBNVfSPqEx6Lk";
    for (const id of listRegisteredSiteIds()) {
      expect(getSiteConfig(id).seo?.googleSiteVerification).toBe(token);
    }
  });

  it("keeps seo.siteUrl per deployed genre site", () => {
    expect(getSiteConfig("kyonyu-av").seo?.siteUrl).toBe(
      "https://kyonyu.vercel.app",
    );
    expect(getSiteConfig("hitodzuma-av").seo?.siteUrl).toBe(
      "https://hitoduma.vercel.app",
    );
    expect(getSiteConfig("jukujo-av").seo?.siteUrl).toBe(
      "https://jukujo.vercel.app",
    );
    expect(getSiteConfig("ntr-av").seo?.siteUrl).toBe(
      "https://netori.vercel.app",
    );
    expect(getSiteConfig("nanpa-videoc").seo?.siteUrl).toBe(
      "https://nanpa.vercel.app",
    );
    expect(getSiteConfig("menseste-videoc").seo?.siteUrl).toBe(
      "https://menseste-videoc.vercel.app",
    );
    expect(getSiteConfig("gyaru-videoc").seo?.siteUrl).toBe(
      "https://gyaru-gyaru.vercel.app",
    );
    expect(getSiteConfig("futanari-comic").seo?.siteUrl).toBe(
      "https://futanari.vercel.app",
    );
  });

  it.each([
    {
      id: "jukujo-av",
      brandName: "熟女AVナビ",
      genres: ["熟女"],
      primary: "#f59e0b",
    },
    {
      id: "hitodzuma-av",
      brandName: "人妻AVナビ",
      genres: ["人妻・主婦"],
      primary: "#fb7185",
    },
    {
      id: "nakadashi-av",
      brandName: "中出しAVナビ",
      genres: ["中出し"],
      primary: "#ef4444",
    },
    {
      id: "kyonyu-av",
      brandName: "巨乳AVナビ",
      genres: ["巨乳"],
      primary: "#ec4899",
    },
    {
      id: "ntr-av",
      brandName: "NTR・寝取りAVナビ",
      genres: ["寝取り・寝取られ・NTR"],
      primary: "#a855f7",
    },
    {
      id: "bishojo-av",
      brandName: "美少女AVナビ",
      genres: ["美少女"],
      primary: "#fb923c",
    },
  ] as const)(
    "registers FANZA keyword site $id with locked genre",
    ({ id, brandName, genres, primary }) => {
      const config = getSiteConfig(id);
      expect(config.id).toBe(id);
      expect(config.brand.name).toBe(brandName);
      expect(config.filters.defaultGenreNames).toEqual([...genres]);
      expect(config.filters.lockGenreFilter).toBe(true);
      expect(config.dmm.gridType).toBe("digital_videoa");
      expect(config.dmm.homeIsListing).toBe(true);
      expect(config.features.floors).toEqual(["digital_videoa"]);
      expect(config.theme.primary).toBe(primary);
      expect(config.theme.primaryHover).toMatch(/^#[0-9a-fA-F]{6}$/);
      expect(config.theme.accent).toMatch(/^#[0-9a-fA-F]{6}$/);
      expect(config.theme.background).toMatch(/^#[0-9a-fA-F]{6}$/);
      expect(config.theme.surface).toMatch(/^#[0-9a-fA-F]{6}$/);
    },
  );

  it("throws on unknown SITE_ID", () => {
    expect(() => getSiteConfig("does-not-exist")).toThrow(/Unknown SITE_ID/);
  });

  it("lists registered site ids for top FANZA keyword sites", () => {
    const ids = listRegisteredSiteIds();
    expect(ids).toEqual(
      expect.arrayContaining([
        "jukujo-av",
        "hitodzuma-av",
        "nakadashi-av",
        "kyonyu-av",
        "ntr-av",
        "bishojo-av",
        "gyaru-videoc",
        "menseste-videoc",
        "hametori-videoc",
        "nanpa-videoc",
        "massage-videoc",
        "pocchari-videoc",
        "futanari-comic",
        "ntr-comic",
        "gyaru-comic",
        "nyotaika-comic",
        "shyuchi-comic",
        "kosoku-comic",
        "shokushu-comic",
        "hololive-doujin",
      ]),
    );
  });

  it.each([
    {
      id: "gyaru-videoc",
      brandName: "ギャル素人ナビ",
      genres: ["ギャル"],
      primary: "#06b6d4",
    },
    {
      id: "menseste-videoc",
      brandName: "メンズエステ素人ナビ",
      genres: ["エステ"],
      primary: "#34d399",
    },
    {
      id: "hametori-videoc",
      brandName: "ハメ撮り素人ナビ",
      genres: ["ハメ撮り"],
      primary: "#ea580c",
    },
    {
      id: "nanpa-videoc",
      brandName: "ナンパ素人ナビ",
      genres: ["ナンパ"],
      primary: "#3b82f6",
    },
    {
      id: "massage-videoc",
      brandName: "マッサージ素人ナビ",
      genres: ["マッサージ・リフレ"],
      primary: "#0ea5e9",
    },
    {
      id: "pocchari-videoc",
      brandName: "ぽっちゃり素人ナビ",
      genres: ["ぽっちゃり"],
      primary: "#84cc16",
    },
  ] as const)(
    "registers videoc specialty site $id with locked genre and no actress hub",
    ({ id, brandName, genres, primary }) => {
      const config = getSiteConfig(id);
      expect(config.id).toBe(id);
      expect(config.brand.name).toBe(brandName);
      expect(config.filters.defaultGenreNames).toEqual([...genres]);
      expect(config.filters.lockGenreFilter).toBe(true);
      expect(config.filters.sidebar).toEqual(["makers", "series"]);
      expect(config.dmm.gridType).toBe("digital_videoc");
      expect(config.dmm.floor).toBe("videoc");
      expect(config.dmm.homeIsListing).toBe(true);
      expect(config.features.floors).toEqual(["digital_videoc"]);
      expect(config.features.showActressHub).toBe(false);
      expect(config.theme.primary).toBe(primary);
      expect(isFloorAllowed("digital_videoc", config)).toBe(true);
      expect(isFloorAllowed("digital_videoa", config)).toBe(false);
    },
  );

  it.each([
    {
      id: "futanari-comic",
      brandName: "ふたなりコミックナビ",
      genres: ["ふたなり"],
      primary: "#f43f5e",
    },
    {
      id: "ntr-comic",
      brandName: "NTRコミックナビ",
      genres: ["寝取り・寝取られ・NTR"],
      primary: "#7c3aed",
    },
    {
      id: "gyaru-comic",
      brandName: "ギャルコミックナビ",
      genres: ["ギャル"],
      primary: "#db2777",
    },
    {
      id: "nyotaika-comic",
      brandName: "女体化コミックナビ",
      genres: ["女体化"],
      primary: "#6366f1",
    },
    {
      id: "shyuchi-comic",
      brandName: "羞恥コミックナビ",
      genres: ["羞恥"],
      primary: "#14b8a6",
    },
    {
      id: "kosoku-comic",
      brandName: "拘束コミックナビ",
      genres: ["拘束"],
      primary: "#b45309",
    },
    {
      id: "shokushu-comic",
      brandName: "触手コミックナビ",
      genres: ["触手"],
      primary: "#22c55e",
    },
  ] as const)(
    "registers comic specialty site $id with locked genre and no actress hub",
    ({ id, brandName, genres, primary }) => {
      const config = getSiteConfig(id);
      expect(config.id).toBe(id);
      expect(config.brand.name).toBe(brandName);
      expect(config.filters.defaultGenreNames).toEqual([...genres]);
      expect(config.filters.lockGenreFilter).toBe(true);
      expect(config.filters.sidebar).toEqual(["makers", "series"]);
      expect(config.dmm.gridType).toBe("ebook_comic");
      expect(config.dmm.floor).toBe("comic");
      expect(config.dmm.homeIsListing).toBe(true);
      expect(config.features.floors).toEqual(["ebook_comic"]);
      expect(config.features.showActressHub).toBe(false);
      expect(config.theme.primary).toBe(primary);
      expect(isFloorAllowed("ebook_comic", config)).toBe(true);
      expect(isFloorAllowed("digital_videoa", config)).toBe(false);
    },
  );

  it("registers hololive-doujin specialty site with locked genre and no actress hub", () => {
    const config = getSiteConfig("hololive-doujin");
    expect(config.id).toBe("hololive-doujin");
    expect(config.brand.name).toBe("ホロライブ同人ナビ");
    expect(config.filters.defaultGenreNames).toEqual(["ホロライブ", "VTuber"]);
    expect(config.filters.lockGenreFilter).toBe(true);
    expect(config.filters.sidebar).toEqual(["makers", "series"]);
    expect(config.dmm.gridType).toBe("doujin_digital_doujin");
    expect(config.dmm.service).toBe("doujin");
    expect(config.dmm.floor).toBe("digital_doujin");
    expect(config.dmm.homeIsListing).toBe(true);
    expect(config.features.floors).toEqual(["doujin_digital_doujin"]);
    expect(config.features.showActressHub).toBe(false);
    expect(config.theme.primary).toBe("#0891b2");
    expect(config.theme.appearance).toBe("light");
    expect(isFloorAllowed("doujin_digital_doujin", config)).toBe(true);
    expect(isFloorAllowed("digital_videoa", config)).toBe(false);
    expect(isFloorAllowed("ebook_comic", config)).toBe(false);
  });

  it("aligns hololive-doujin fixed genre with content-id tagging manifest", () => {
    const manifest = JSON.parse(
      readFileSync(
        path.join(process.cwd(), "data/hololive-doujin-content-ids.json"),
        "utf8",
      ),
    ) as {
      siteId: string;
      genreTag: string;
      contentIds: string[];
    };
    const config = getSiteConfig("hololive-doujin");
    expect(manifest.siteId).toBe(config.id);
    expect(config.filters.defaultGenreNames).toContain(manifest.genreTag);
    expect(config.filters.defaultGenreNames).toContain("VTuber");
    expect(manifest.contentIds.length).toBeGreaterThan(0);
    expect(new Set(manifest.contentIds).size).toBe(manifest.contentIds.length);
  });

  it("ignores request genres when lockGenreFilter is on", () => {
    const config = getSiteConfig("kyonyu-av");
    expect(config.filters.lockGenreFilter).toBe(true);
    expect(mergeDefaultGenres(["人妻", "巨乳"], config)).toEqual(["巨乳"]);
    expect(mergeDefaultGenres([], config)).toEqual(["巨乳"]);
    expect(mergeDefaultGenres(null, config)).toEqual(["巨乳"]);
  });

  it("drops stale client genres on locked specialty site switch", () => {
    const config = getSiteConfig("futanari-comic");
    expect(
      mergeDefaultGenres(["ホロライブ", "VTuber"], config),
    ).toEqual(["ふたなり"]);
  });

  it("merges default genres ahead of request genres when unlocked", () => {
    const config = {
      ...getSiteConfig("kyonyu-av"),
      filters: {
        ...getSiteConfig("kyonyu-av").filters,
        lockGenreFilter: false,
      },
    };
    expect(mergeDefaultGenres(["人妻", "巨乳"], config)).toEqual([
      "巨乳",
      "人妻",
    ]);
  });

  it("allows only configured floors", () => {
    const config = getSiteConfig("kyonyu-av");
    expect(isFloorAllowed("digital_videoa", config)).toBe(true);
    expect(isFloorAllowed("ebook_comic", config)).toBe(false);
  });

  it("builds brand title with titleSuffix", () => {
    expect(getBrandTitle("巨乳AV作品一覧")).toBe("巨乳AV作品一覧｜巨乳AVナビ");
  });

  it("exposes per-site brand image paths under public/img/<id>/", () => {
    for (const id of listRegisteredSiteIds()) {
      const brand = getSiteConfig(id).brand;
      expect(brand.logoPath).toBe(`/img/${id}/logo-240.webp`);
      expect(brand.ogImagePath).toBe(`/img/${id}/og-1200x630.webp`);
      expect(brand.faviconPath).toBe(`/img/${id}/favicon-32.png`);
      expect(brand.iconPath).toBe(`/img/${id}/icon.png`);
      expect(brand.placeholderPath).toBe(`/img/${id}/placeholder-240.webp`);
      expect(brand.placeholderSmallPath).toBe(
        `/img/${id}/placeholder-120.webp`,
      );
    }
  });
});
