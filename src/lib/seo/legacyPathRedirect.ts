/**
 * 旧URL（/ebook/... 等）→ 現行正規パスへの写像。
 * middleware / next.config の 301 とテストで共通利用する。
 *
 * 長いプレフィックスを先に評価する（例: /ebook/photo/performers が /ebook/photo より先）。
 * collapse: true のとき、配下パスもすべて `to` へ集約する（廃止フロア向け）。
 */

export type LegacyPrefixRedirect = {
  from: string;
  to: string;
  /** true: `/from` も `/from/...` も常に `to` へ（suffix を付けない） */
  collapse?: boolean;
};

const LEGACY_PREFIX_REDIRECTS: ReadonlyArray<LegacyPrefixRedirect> = [
  { from: "/ebook/photo/performers", to: "/actress" },
  { from: "/ebook/comic", to: "/comic" },
  { from: "/ebook/photo", to: "/photo" },
  { from: "/ranking/ebook/comic", to: "/ranking/comic" },
  { from: "/ranking/ebook/photo", to: "/ranking/photo" },
  { from: "/ranking/ebook/novel", to: "/ranking/comic" },
  { from: "/ranking/ebook/otherbooks", to: "/ranking/comic" },
  { from: "/ranking/lod", to: "/ranking", collapse: true },
  { from: "/ranking/mono", to: "/ranking", collapse: true },
  { from: "/ranking/pcsoft", to: "/ranking", collapse: true },
  { from: "/ranking/dmmtv", to: "/ranking", collapse: true },
  { from: "/ranking/ebook", to: "/ranking", collapse: true },
  { from: "/comics", to: "/comic" },
  { from: "/videos", to: "/videoc" },
  { from: "/doujins", to: "/digital_doujin" },
  { from: "/digital_doujin_tl", to: "/digital_doujin" },
  { from: "/digital_doujin_bl", to: "/digital_doujin" },
  { from: "/talent", to: "/actress", collapse: true },
  { from: "/lod", to: "/", collapse: true },
  { from: "/mono", to: "/", collapse: true },
  { from: "/pcsoft", to: "/", collapse: true },
  { from: "/dmmtv_video", to: "/", collapse: true },
];

/** 旧フラット週次ランキング → 現行 /ranking/{floor}/weekly/{YYYY}-w{WW} */
const FLAT_WEEKLY_RANKING_RE =
  /^\/ranking\/(ebook-comic|ebook-photo|ebook-novel|ebook-otherbooks|digital-videoa|digital-videoc|doujin-digital_doujin)-(\d{4})-week(\d{1,2})$/;

const FLAT_WEEKLY_FLOOR: Readonly<Record<string, string | null>> = {
  "ebook-comic": "comic",
  "ebook-photo": "photo",
  "ebook-novel": null,
  "ebook-otherbooks": null,
  "digital-videoa": "videoa",
  "digital-videoc": "videoc",
  "doujin-digital_doujin": "digital_doujin",
};

/** 廃止 ebook 詳細 → /content/{id}（DB で正しい floor へ再301） */
const DROPPED_EBOOK_DETAIL_RE =
  /^\/ebook\/(novel|otherbooks)\/([^/]+)$/;

const DROPPED_DETAIL_ALIASES_RE = /^\/(novel|otherbooks)\/([^/]+)$/;

const ACCESS_LIKES_WEEKLY_RE = /^\/ranking\/(access|likes)-weekly$/;

/** 末尾スラッシュを除いたパス（ルート `/` は維持） */
export function stripTrailingSlash(pathname: string): string {
  if (pathname.length > 1 && pathname.endsWith("/")) {
    return pathname.slice(0, -1);
  }
  return pathname;
}

function padWeek(week: string): string {
  return week.padStart(2, "0");
}

function resolveFlatWeeklyRanking(path: string): string | null {
  const match = path.match(FLAT_WEEKLY_RANKING_RE);
  if (!match) return null;

  const [, key, year, week] = match;
  const floor = FLAT_WEEKLY_FLOOR[key];
  const weekToken = `${year}-w${padWeek(week)}`;

  if (!floor) {
    // novel / otherbooks は現行フロアなし → コミック週次ハブへ
    return "/ranking/comic/weekly";
  }

  return `/ranking/${floor}/weekly/${weekToken}`;
}

function resolveDroppedProductAlias(path: string): string | null {
  const ebook = path.match(DROPPED_EBOOK_DETAIL_RE);
  if (ebook) {
    return `/content/${ebook[2]}`;
  }

  const alias = path.match(DROPPED_DETAIL_ALIASES_RE);
  if (alias) {
    return `/content/${alias[2]}`;
  }

  if (path === "/ebook/novel" || path === "/ebook/otherbooks") {
    return "/comic";
  }

  return null;
}

/**
 * レガシーパスなら正規パスを返す。変更不要なら null。
 * クエリは含めない（呼び出し側で search を付与する）。
 */
export function resolveLegacyPath(pathname: string): string | null {
  const path = stripTrailingSlash(pathname);

  const flatWeekly = resolveFlatWeeklyRanking(path);
  if (flatWeekly) return flatWeekly;

  const accessLikes = path.match(ACCESS_LIKES_WEEKLY_RE);
  if (accessLikes) {
    return `/ranking/${accessLikes[1]}`;
  }

  const dropped = resolveDroppedProductAlias(path);
  if (dropped) return dropped;

  for (const { from, to, collapse } of LEGACY_PREFIX_REDIRECTS) {
    if (path === from) {
      return to;
    }
    if (path.startsWith(`${from}/`)) {
      if (collapse || to === "/") {
        return to;
      }
      return `${to}${path.slice(from.length)}`;
    }
  }

  return null;
}
