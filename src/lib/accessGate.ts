/**
 * Vercel WAF（vercel.json routes.mitigate）と middleware で共有するアクセス拒否。
 * 国は実クライアント国を使う。Cloudflare 経由時は cf-ipcountry を優先し、
 * 無いときだけ x-vercel-ip-country。リファラは見ない。
 * （CF 配下では x-vercel-ip-country はエッジ PoP の国になり、
 *  CN/US クライアントが JP 扱いで通ってしまうため。）
 * User-Agent は偽装できる。国ヘッダーはエッジが付与する。
 */

import { resolveCountryCodeFromHeaders } from "@/lib/geoCountry";
import { AI_SEARCH_CRAWLER_USER_AGENTS } from "@/lib/botControl";

/**
 * 日本国外でも通す主要検索クローラー。部分一致・大文字小文字は区別しない。
 * `Googlebot` を含まない Google 系（GoogleOther / Storebot-Google 等）も列挙する。
 * AI は検索・引用向けのみ（GPTBot / ClaudeBot / CCBot 等の学習系は含めない）。
 * ※ Cloudflare Bot Fight Mode は UA 許可だけでは回避できない（検証済み Bot / AS15169）。
 */
export const ALLOWED_SEARCH_CRAWLER_UA_TOKENS = [
  "Googlebot",
  "Google-InspectionTool",
  /** GSC 所有権確認（HTML タグ / HTML ファイル）。国外から来るため必須 */
  "Google-Site-Verification",
  "GoogleOther",
  "Storebot-Google",
  "AdsBot-Google",
  "Mediapartners-Google",
  "FeedFetcher-Google",
  "bingbot",
  "BingPreview",
  "Yahoo! Slurp",
  "Y!J-ASR",
  "Y!J-WSC",
  "DuckDuckBot",
  "Applebot",
  ...AI_SEARCH_CRAWLER_USER_AGENTS,
] as const;

/** 国に関係なく拒否するクローラー。許可リストに含まれる UA は除く。 */
export const DENIED_CRAWLER_UA_TOKENS = [
  "YandexBot",
  "YandexImages",
  "Yandex",
  "360Spider",
  "Bytespider",
  "PetalBot",
  "Sogou",
  "Baiduspider",
  "DotBot",
  "SemrushBot",
  "AhrefsBot",
  "MJ12bot",
  "BLEXBot",
] as const;

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** vercel.json の header value と middleware が共有する PCRE。`(?i)` で大小を無視する。 */
export function buildUaContainsPattern(tokens: readonly string[]): string {
  const body = tokens.map(escapeRegExp).join("|");
  return `(?i)(?:${body})`;
}

export const ALLOWED_SEARCH_CRAWLER_UA_PATTERN = buildUaContainsPattern(
  ALLOWED_SEARCH_CRAWLER_UA_TOKENS,
);

export const DENIED_CRAWLER_UA_PATTERN = buildUaContainsPattern(
  DENIED_CRAWLER_UA_TOKENS,
);

function matchesSharedPattern(pattern: string, userAgent: string): boolean {
  if (!pattern.startsWith("(?i)")) {
    throw new Error("access gate pattern must start with (?i)");
  }
  return new RegExp(pattern.slice("(?i)".length), "i").test(userAgent);
}

export function isAllowedSearchCrawler(userAgent: string | null | undefined): boolean {
  if (!userAgent) return false;
  return matchesSharedPattern(ALLOWED_SEARCH_CRAWLER_UA_PATTERN, userAgent);
}

/** 空の User-Agent は拒否しない。許可リストに含まれる UA も拒否しない。 */
export function isDeniedCrawler(userAgent: string | null | undefined): boolean {
  if (!userAgent) return false;
  if (isAllowedSearchCrawler(userAgent)) return false;
  return matchesSharedPattern(DENIED_CRAWLER_UA_PATTERN, userAgent);
}

export function isVercelDeployment(): boolean {
  return process.env.VERCEL === "1";
}

/**
 * 拒否するなら true。
 * クローラー拒否は常時。国制限は VERCEL=1 のときだけ。
 */
export function shouldDenyAccess(headers: Headers): boolean {
  const userAgent = headers.get("user-agent");
  if (isDeniedCrawler(userAgent)) return true;
  if (!isVercelDeployment()) return false;
  if (isAllowedSearchCrawler(userAgent)) return false;

  const country = resolveCountryCodeFromHeaders(headers) ?? "";
  return country !== "JP";
}

type HeaderMatch = {
  type: "header";
  key: string;
  /**
   * 文字列の単独指定は Vercel 上で **ヘッダ値全体の一致** になりやすい。
   * UA 部分一致（`Mozilla/... Googlebot/...`）には必ず `{ re: ... }` を使う。
   */
  value?: string | { neq: string } | { re: string };
};

export type AccessGateRoute = {
  src: string;
  has?: HeaderMatch[];
  missing?: HeaderMatch[];
  mitigate: { action: "deny" };
};

/** 関数実行前に Vercel WAF が評価するルート。 */
export function buildVercelAccessRoutes(): AccessGateRoute[] {
  // 重要: value を文字列のまま置くと UA トークン完全一致になり、
  // 実 Googlebot / Google-InspectionTool（Mozilla/... 付き）が非 JP deny に落ちる。
  const allowUa: HeaderMatch = {
    type: "header",
    key: "user-agent",
    value: { re: ALLOWED_SEARCH_CRAWLER_UA_PATTERN },
  };

  return [
    {
      src: "/(.*)",
      has: [
        {
          type: "header",
          key: "user-agent",
          value: { re: DENIED_CRAWLER_UA_PATTERN },
        },
      ],
      missing: [allowUa],
      mitigate: { action: "deny" },
    },
    // Cloudflare 経由: 実クライアント国は cf-ipcountry。PoP 国の x-vercel-ip-country は見ない。
    {
      src: "/(.*)",
      has: [
        {
          type: "header",
          key: "cf-ipcountry",
          value: { neq: "JP" },
        },
      ],
      missing: [allowUa],
      mitigate: { action: "deny" },
    },
    // Cloudflare 未経由: 国ヘッダー欠落は fail-closed。
    {
      src: "/(.*)",
      missing: [
        { type: "header", key: "cf-ipcountry" },
        { type: "header", key: "x-vercel-ip-country" },
        allowUa,
      ],
      mitigate: { action: "deny" },
    },
    // Cloudflare 未経由: x-vercel-ip-country が JP 以外。
    {
      src: "/(.*)",
      has: [
        {
          type: "header",
          key: "x-vercel-ip-country",
          value: { neq: "JP" },
        },
      ],
      missing: [{ type: "header", key: "cf-ipcountry" }, allowUa],
      mitigate: { action: "deny" },
    },
  ];
}
