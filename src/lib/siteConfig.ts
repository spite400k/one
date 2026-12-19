import type { SiteConfig, SiteFloorKey } from "@/types/siteConfig";
import bishojoAv from "../../sites/bishojo-av.json";
import futanariComic from "../../sites/futanari-comic.json";
import gyaruComic from "../../sites/gyaru-comic.json";
import gyaruVideoc from "../../sites/gyaru-videoc.json";
import hametoriVideoc from "../../sites/hametori-videoc.json";
import hitodzumaAv from "../../sites/hitodzuma-av.json";
import hololiveDoujin from "../../sites/hololive-doujin.json";
import jukujoAv from "../../sites/jukujo-av.json";
import kosokuComic from "../../sites/kosoku-comic.json";
import kyonyuAv from "../../sites/kyonyu-av.json";
import massageVideoc from "../../sites/massage-videoc.json";
import mensesteVideoc from "../../sites/menseste-videoc.json";
import nakadashiAv from "../../sites/nakadashi-av.json";
import nanpaVideoc from "../../sites/nanpa-videoc.json";
import ntrAv from "../../sites/ntr-av.json";
import ntrComic from "../../sites/ntr-comic.json";
import nyotaikaComic from "../../sites/nyotaika-comic.json";
import pocchariVideoc from "../../sites/pocchari-videoc.json";
import shokushuComic from "../../sites/shokushu-comic.json";
import shyuchiComic from "../../sites/shyuchi-comic.json";

const SITE_REGISTRY: Record<string, SiteConfig> = {
  "bishojo-av": bishojoAv as SiteConfig,
  "futanari-comic": futanariComic as SiteConfig,
  "gyaru-comic": gyaruComic as SiteConfig,
  "gyaru-videoc": gyaruVideoc as SiteConfig,
  "hametori-videoc": hametoriVideoc as SiteConfig,
  "hitodzuma-av": hitodzumaAv as SiteConfig,
  "hololive-doujin": hololiveDoujin as SiteConfig,
  "jukujo-av": jukujoAv as SiteConfig,
  "kosoku-comic": kosokuComic as SiteConfig,
  "kyonyu-av": kyonyuAv as SiteConfig,
  "massage-videoc": massageVideoc as SiteConfig,
  "menseste-videoc": mensesteVideoc as SiteConfig,
  "nakadashi-av": nakadashiAv as SiteConfig,
  "nanpa-videoc": nanpaVideoc as SiteConfig,
  "ntr-av": ntrAv as SiteConfig,
  "ntr-comic": ntrComic as SiteConfig,
  "nyotaika-comic": nyotaikaComic as SiteConfig,
  "pocchari-videoc": pocchariVideoc as SiteConfig,
  "shokushu-comic": shokushuComic as SiteConfig,
  "shyuchi-comic": shyuchiComic as SiteConfig,
};

export const DEFAULT_SITE_ID = "kyonyu-av";

/**
 * Next.js inlines only a direct `process.env.NEXT_PUBLIC_*` read into the
 * client bundle. `env.NEXT_PUBLIC_SITE_ID` stays undefined in the browser,
 * so client UI would keep the kyonyu-av defaults (巨乳).
 */
function readPublicSiteId(env: NodeJS.ProcessEnv): string | undefined {
  if (env === process.env) {
    return process.env.NEXT_PUBLIC_SITE_ID?.trim() || undefined;
  }
  return env.NEXT_PUBLIC_SITE_ID?.trim() || undefined;
}

/** Resolve active site id from env (client uses NEXT_PUBLIC_SITE_ID). */
export function resolveSiteId(
  env: NodeJS.ProcessEnv = process.env,
): string {
  return readPublicSiteId(env) || env.SITE_ID?.trim() || DEFAULT_SITE_ID;
}

/**
 * アクセスログ用。未設定や未登録 ID はデフォルトサイトへ倒さず null にする。
 * 誤って kyonyu-av として記録しないため。
 */
export function resolveConfiguredSiteId(
  env: NodeJS.ProcessEnv = process.env,
): string | null {
  const siteId = readPublicSiteId(env) || env.SITE_ID?.trim() || "";
  if (!siteId || !SITE_REGISTRY[siteId]) {
    return null;
  }
  return siteId;
}

export function getSiteConfig(
  siteId: string = resolveSiteId(),
): SiteConfig {
  const config = SITE_REGISTRY[siteId];
  if (!config) {
    const known = Object.keys(SITE_REGISTRY).join(", ");
    throw new Error(
      `Unknown SITE_ID "${siteId}". Known ids: ${known || "(none)"}`,
    );
  }
  return config;
}

/**
 * Merge request genres with site defaultGenreNames (unique, defaults first).
 * lockGenreFilter 時はクライアント送信ジャンルを無視し、サイト固定のみ返す
 * （SITE_ID 切替直後の古いクライアント残骸を混ぜない）。
 */
export function mergeDefaultGenres(
  requestGenres: string[] | undefined | null,
  config: SiteConfig = getSiteConfig(),
): string[] {
  const defaults = (config.filters.defaultGenreNames ?? []).filter(Boolean);
  if (config.filters.lockGenreFilter) {
    return [...defaults];
  }
  const extra = (requestGenres ?? []).filter(Boolean);
  const seen = new Set<string>();
  const merged: string[] = [];
  for (const g of [...defaults, ...extra]) {
    if (!g || seen.has(g)) continue;
    seen.add(g);
    merged.push(g);
  }
  return merged;
}

export function isFloorAllowed(
  floorKey: string,
  config: SiteConfig = getSiteConfig(),
): floorKey is SiteFloorKey {
  return (config.features.floors as string[]).includes(floorKey);
}

export function listRegisteredSiteIds(): string[] {
  return Object.keys(SITE_REGISTRY);
}

export function getBrandTitle(
  pageTitle: string,
  config: SiteConfig = getSiteConfig(),
): string {
  return `${pageTitle}${config.brand.titleSuffix}`;
}

/** Document title brand suffix (e.g. "｜巨乳AVナビ") */
export function getBrandSuffix(
  config: SiteConfig = getSiteConfig(),
): string {
  return config.brand.titleSuffix;
}

export function getBrandName(
  config: SiteConfig = getSiteConfig(),
): string {
  return config.brand.name;
}
