/**
 * 海外スパム系クローラー制御。
 * robots.txt（方針表明）と middleware（実効ブロック）で共通利用する。
 *
 * 注意:
 * - robots.txt を守らない Bot は UA ブロックが必要
 * - UA 判定では Googlebot / Bingbot / AI 検索クローラーを誤って拒否しない
 * - 国による全面ブロックは middleware の日本限定ゲートが担当する
 */

/** Cloudflare WAF カスタムルール用の UA 部分一致トークン（middleware と同期） */
export const SPAM_CRAWLER_UA_TOKENS = [
  "yandex",
  "360spider",
  "haosouspider",
  "sosospider",
  "sogou",
  "baiduspider",
  "bytespider",
  "petalbot",
  "megaindex",
  "blexbot",
  "dotbot",
  "mauibot",
  "dataforseobot",
] as const;

/**
 * AI 検索・リアルタイム引用向けクローラーの UA 部分一致トークン。
 * 国ゲート（accessGate）許可・robots Allow・スパム誤爆回避で共用する。
 */
export const AI_SEARCH_CRAWLER_UA_TOKENS = [
  "oai-searchbot",
  "chatgpt-user",
  "claude-searchbot",
  "claude-user",
  "perplexitybot",
  "perplexity-user",
] as const;

/** AI 検索向け robots.txt User-agent 名（公式表記） */
export const AI_SEARCH_CRAWLER_USER_AGENTS = [
  "OAI-SearchBot",
  "ChatGPT-User",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Perplexity-User",
] as const;

/**
 * AI 学習・モデル拡張向けクローラーの UA 部分一致トークン。
 * robots Allow とスパム誤爆回避には含めるが、国ゲートは通さない。
 */
export const AI_TRAINING_CRAWLER_UA_TOKENS = [
  "gptbot",
  "claudebot",
  "google-extended",
  "applebot-extended",
  "amazonbot",
  "ccbot",
  "meta-externalagent",
  "meta-externalfetcher",
] as const;

/** AI 学習向け robots.txt User-agent 名（公式表記） */
export const AI_TRAINING_CRAWLER_USER_AGENTS = [
  "GPTBot",
  "ClaudeBot",
  "Google-Extended",
  "Applebot-Extended",
  "Amazonbot",
  "CCBot",
  "Meta-ExternalAgent",
  "Meta-ExternalFetcher",
] as const;

/**
 * AI 検索・引用・学習向けクローラーの UA 部分一致トークン。
 * robots.txt の明示 Allow と middleware / WAF の通過判定で共用する。
 */
export const AI_CRAWLER_UA_TOKENS = [
  ...AI_SEARCH_CRAWLER_UA_TOKENS,
  ...AI_TRAINING_CRAWLER_UA_TOKENS,
] as const;

/** robots.txt の User-agent 名（公式表記） */
export const AI_CRAWLER_USER_AGENTS = [
  ...AI_SEARCH_CRAWLER_USER_AGENTS,
  ...AI_TRAINING_CRAWLER_USER_AGENTS,
] as const;

/** WAF で必ず通す主要クローラー・プレビューボットの UA トークン */
export const ALLOWED_BOT_UA_TOKENS = [
  "googlebot",
  "google-inspectiontool",
  "googleother",
  "storebot-google",
  "adsbot-google",
  "mediapartners-google",
  "feedfetcher-google",
  "bingbot",
  "bingpreview",
  "duckduckbot",
  "applebot",
  "yahoo! slurp",
  "twitterbot",
  "facebookexternalhit",
  "linkedinbot",
  "slackbot",
  "discordbot",
  "line-poker",
  "embedly",
  ...AI_CRAWLER_UA_TOKENS,
] as const;

/** robots.txt で Disallow: / にする User-agent 名 */
export const DISALLOWED_CRAWLER_USER_AGENTS = [
  "Yandex",
  "YandexBot",
  "YandexImages",
  "YandexAccessibilityBot",
  "YandexMobileBot",
  "YandexMetrika",
  "360Spider",
  "HaosouSpider",
  "Sosospider",
  "Sogou",
  "Sogou web spider",
  "Sogou News Spider",
  "Baiduspider",
  "Baiduspider-image",
  "Bytespider",
  "PetalBot",
  "MegaIndex",
  "BLEXBot",
  "DotBot",
  "MauiBot",
  "DataForSeoBot",
] as const;

/**
 * middleware で 403 にする UA 部分一致パターン。
 * 寛容な正規表現で主要検索エンジンを誤爆しないこと。
 */
const BLOCKED_UA_PATTERNS: RegExp[] = SPAM_CRAWLER_UA_TOKENS.map(
  (token) => new RegExp(token, "i"),
);

/** 絶対に通す主要クローラー・プレビューボット */
const ALLOWED_UA_PATTERNS: RegExp[] = ALLOWED_BOT_UA_TOKENS.map(
  (token) => new RegExp(token.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i"),
);

export function isAllowedSearchOrPreviewBot(userAgent: string | null | undefined): boolean {
  const ua = userAgent ?? "";
  if (!ua) return false;
  return ALLOWED_UA_PATTERNS.some((re) => re.test(ua));
}

export function isDisallowedSpamCrawler(userAgent: string | null | undefined): boolean {
  const ua = userAgent ?? "";
  if (!ua) return false;
  if (isAllowedSearchOrPreviewBot(ua)) return false;
  return BLOCKED_UA_PATTERNS.some((re) => re.test(ua));
}

/** robots MetadataRoute 用ルール片（スパムクローラー拒否） */
export function buildSpamCrawlerRobotsRules(): {
  userAgent: string;
  disallow: string;
}[] {
  return DISALLOWED_CRAWLER_USER_AGENTS.map((userAgent) => ({
    userAgent,
    disallow: "/",
  }));
}

/** robots MetadataRoute 用ルール片（AI クローラー明示 Allow） */
export function buildAiCrawlerRobotsRules(): {
  userAgent: string;
  allow: string;
}[] {
  return AI_CRAWLER_USER_AGENTS.map((userAgent) => ({
    userAgent,
    allow: "/",
  }));
}

/**
 * 国コードベースの追加ブロック対象（疑わしいスクレイパー用途）。
 * Googlebot / AI クローラー等は isAllowedSearchOrPreviewBot で先に除外すること。
 */
export const HIGH_NOISE_COUNTRY_CODES = new Set(["CN", "SG", "RU", "HK"]);

export function isHighNoiseCountry(countryCode: string | null | undefined): boolean {
  if (!countryCode) return false;
  return HIGH_NOISE_COUNTRY_CODES.has(countryCode.toUpperCase());
}

/**
 * UA に bot/spider/crawl を含み、かつノイズ国からのアクセスならブロック候補。
 * 正規ブラウザ（Chrome 等）は通す。
 */
export function looksLikeAutomatedClient(userAgent: string | null | undefined): boolean {
  const ua = userAgent ?? "";
  if (!ua) return true;
  if (isAllowedSearchOrPreviewBot(ua)) return false;
  return /(bot|spider|crawler|scraper|httpclient|python-requests|curl\/|wget\/|scrapy)/i.test(
    ua,
  );
}
