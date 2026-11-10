// src/lib/buildCloudflareWafExpression.ts
// botControl / accessGate の UA リストから Cloudflare WAF カスタムルール式を生成する。

import { ALLOWED_SEARCH_CRAWLER_UA_TOKENS } from "@/lib/accessGate";
import {
  ALLOWED_BOT_UA_TOKENS,
  HIGH_NOISE_COUNTRY_CODES,
  SPAM_CRAWLER_UA_TOKENS,
} from "@/lib/botControl";

/**
 * Cloudflare `contains` は大文字小文字を区別する。
 * UA は `Googlebot` / `Google-InspectionTool` のように混在するため、
 * 必ず lower(field) 側で比較する（トークンは小文字前提）。
 */
function containsToken(field: string, token: string): string {
  const escaped = token
    .toLowerCase()
    .replace(/\\/g, "\\\\")
    .replace(/"/g, '\\"');
  return `lower(${field}) contains "${escaped}"`;
}

function joinOr(expressions: string[]): string {
  if (expressions.length === 0) return "false";
  if (expressions.length === 1) return expressions[0];
  return `(${expressions.join(" or ")})`;
}

function joinAnd(expressions: string[]): string {
  if (expressions.length === 0) return "true";
  if (expressions.length === 1) return expressions[0];
  return `(${expressions.join(" and ")})`;
}

/** 海外スパムクローラー UA を Block する WAF 式 */
export function buildSpamCrawlerBlockExpression(): string {
  const spamMatches = SPAM_CRAWLER_UA_TOKENS.map((token) =>
    containsToken("http.user_agent", token),
  );
  const allowedMatches = ALLOWED_BOT_UA_TOKENS.map((token) =>
    containsToken("http.user_agent", token),
  );

  return joinAnd([
    joinOr(spamMatches),
    `not ${joinOr(allowedMatches)}`,
  ]);
}

/**
 * ノイズ国からの自動化クライアントを Challenge する WAF 式（段階導入用）。
 * Bot Fight Mode と併用し、JP 以外の即 Block は避ける。
 */
export function buildNoiseCountryBotChallengeExpression(): string {
  const countryMatches = [...HIGH_NOISE_COUNTRY_CODES].map(
    (code) => `ip.geoip.country eq "${code}"`,
  );
  const automatedMatches = [
    'lower(http.user_agent) contains "bot"',
    'lower(http.user_agent) contains "spider"',
    'lower(http.user_agent) contains "crawler"',
    'lower(http.user_agent) contains "scraper"',
    'lower(http.user_agent) contains "python-requests"',
    'lower(http.user_agent) contains "curl/"',
    'lower(http.user_agent) contains "wget/"',
    'lower(http.user_agent) contains "scrapy"',
  ];
  const allowedMatches = ALLOWED_BOT_UA_TOKENS.map((token) =>
    containsToken("http.user_agent", token),
  );

  return joinAnd([
    joinOr(countryMatches),
    joinOr(automatedMatches),
    `not ${joinOr(allowedMatches)}`,
  ]);
}

/**
 * 日本以外からの訪問を Block（検証済み Bot + 主要検索クローラー UA を除外）。
 * middleware / vercel.json の日本限定ゲートとエッジで二重化する。
 *
 * - `cf.client.bot`: Cloudflare が認識する善意 Bot（Googlebot / InspectionTool 等）
 * - UA allowlist: 認識漏れ時の保険（lower() で大文字小文字を吸収）
 * 偽装 UA だけで全 Bot を通すわけではない（Bot Fight / 検証と併用）。
 */
export function buildNonJapanVisitorBlockExpression(): string {
  const allowedMatches = ALLOWED_SEARCH_CRAWLER_UA_TOKENS.map((token) =>
    containsToken("http.user_agent", token),
  );

  return joinAnd([
    'not ip.geoip.country eq "JP"',
    "not cf.client.bot",
    `not ${joinOr(allowedMatches)}`,
  ]);
}
