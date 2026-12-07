import { describe, expect, it } from "vitest";
import {
  AI_SEARCH_CRAWLER_UA_TOKENS,
  AI_TRAINING_CRAWLER_UA_TOKENS,
  buildAiCrawlerRobotsRules,
  buildSpamCrawlerRobotsRules,
  isAllowedSearchOrPreviewBot,
  isDisallowedSpamCrawler,
  isHighNoiseCountry,
  looksLikeAutomatedClient,
} from "@/lib/botControl";

describe("botControl", () => {
  it("allows major search and preview bots", () => {
    expect(isAllowedSearchOrPreviewBot("Mozilla/5.0 (compatible; Googlebot/2.1)")).toBe(
      true,
    );
    expect(isAllowedSearchOrPreviewBot("Mozilla/5.0 (compatible; bingbot/2.0)")).toBe(
      true,
    );
    expect(isAllowedSearchOrPreviewBot("Twitterbot/1.0")).toBe(true);
    expect(isDisallowedSpamCrawler("Mozilla/5.0 (compatible; Googlebot/2.1)")).toBe(
      false,
    );
  });

  it("allows AI search and training crawlers", () => {
    expect(
      isAllowedSearchOrPreviewBot(
        "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; GPTBot/1.4; +https://openai.com/gptbot)",
      ),
    ).toBe(true);
    expect(
      isAllowedSearchOrPreviewBot(
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36; compatible; OAI-SearchBot/1.4; +https://openai.com/searchbot",
      ),
    ).toBe(true);
    expect(isAllowedSearchOrPreviewBot("Mozilla/5.0 (compatible; ClaudeBot/1.0)")).toBe(
      true,
    );
    expect(
      isAllowedSearchOrPreviewBot("Mozilla/5.0 (compatible; PerplexityBot/1.0)"),
    ).toBe(true);
    expect(isAllowedSearchOrPreviewBot("Mozilla/5.0 (compatible; Google-Extended)")).toBe(
      true,
    );
    expect(looksLikeAutomatedClient("Mozilla/5.0 (compatible; GPTBot/1.4)")).toBe(false);
    expect(looksLikeAutomatedClient("Mozilla/5.0 (compatible; PerplexityBot/1.0)")).toBe(
      false,
    );
  });

  it("flags yandex / 360 / baidu / bytespider as spam crawlers", () => {
    expect(isDisallowedSpamCrawler("Mozilla/5.0 (compatible; YandexBot/3.0)")).toBe(
      true,
    );
    expect(isDisallowedSpamCrawler("Mozilla/5.0 (compatible; 360Spider)")).toBe(true);
    expect(isDisallowedSpamCrawler("Mozilla/5.0 (compatible; Baiduspider/2.0)")).toBe(
      true,
    );
    expect(isDisallowedSpamCrawler("Mozilla/5.0 (compatible; Bytespider)")).toBe(true);
  });

  it("does not flag normal browsers", () => {
    const chrome =
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";
    expect(isDisallowedSpamCrawler(chrome)).toBe(false);
    expect(looksLikeAutomatedClient(chrome)).toBe(false);
  });

  it("detects high-noise countries and automated clients", () => {
    expect(isHighNoiseCountry("CN")).toBe(true);
    expect(isHighNoiseCountry("SG")).toBe(true);
    expect(isHighNoiseCountry("JP")).toBe(false);
    expect(looksLikeAutomatedClient("python-requests/2.31.0")).toBe(true);
    expect(looksLikeAutomatedClient("curl/8.5.0")).toBe(true);
  });

  it("builds robots disallow rules for spam crawlers", () => {
    const rules = buildSpamCrawlerRobotsRules();
    expect(rules.length).toBeGreaterThan(5);
    expect(rules.every((r) => r.disallow === "/")).toBe(true);
    expect(rules.some((r) => r.userAgent === "YandexBot")).toBe(true);
    expect(rules.some((r) => r.userAgent === "360Spider")).toBe(true);
  });

  it("builds robots allow rules for AI crawlers", () => {
    const rules = buildAiCrawlerRobotsRules();
    expect(rules.length).toBeGreaterThan(10);
    expect(rules.every((r) => r.allow === "/")).toBe(true);
    expect(rules.some((r) => r.userAgent === "GPTBot")).toBe(true);
    expect(rules.some((r) => r.userAgent === "OAI-SearchBot")).toBe(true);
    expect(rules.some((r) => r.userAgent === "PerplexityBot")).toBe(true);
  });

  it("keeps AI search and training crawler token lists disjoint", () => {
    const search = new Set(AI_SEARCH_CRAWLER_UA_TOKENS);
    const training = new Set(AI_TRAINING_CRAWLER_UA_TOKENS);
    expect(search.has("oai-searchbot")).toBe(true);
    expect(search.has("perplexitybot")).toBe(true);
    expect(training.has("gptbot")).toBe(true);
    expect(training.has("claudebot")).toBe(true);
    expect(training.has("ccbot")).toBe(true);
    for (const token of search) {
      expect(training.has(token)).toBe(false);
    }
  });
});
