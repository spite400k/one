import { describe, expect, it } from "vitest";
import { buildLlmsTxt } from "@/lib/seo/buildLlmsTxt";

const SITE = "https://www.fanzaportal.com";

describe("buildLlmsTxt", () => {
  it("starts with required H1 per llms.txt v2 spec", () => {
    const text = buildLlmsTxt(SITE);
    expect(text.startsWith("# 巨乳AVナビ\n")).toBe(true);
  });

  it("includes blockquote summary and absolute URLs", () => {
    const text = buildLlmsTxt(SITE);
    expect(text).toContain("> 巨乳ジャンルのAV作品を新着・人気から比較");
    expect(text).toContain(`[ホーム](${SITE}/)`);
    expect(text).toContain(`[sitemap.xml](${SITE}/sitemap.xml)`);
    expect(text).toContain(`[robots.txt](${SITE}/robots.txt)`);
  });

  it("documents dynamic URL patterns and enabled floor hubs", () => {
    const text = buildLlmsTxt(SITE);
    expect(text).toContain("/videoa/{content_id}");
    expect(text).toContain("/actress/{actress_id}");
    expect(text).toContain(`[動画(AV)](${SITE}/videoa)`);
    expect(text).not.toContain(`[同人](${SITE}/digital_doujin)`);
  });

  it("includes about page for contact and policies", () => {
    const text = buildLlmsTxt(SITE);
    expect(text).toContain(`[サイトについて](${SITE}/about)`);
  });
});
