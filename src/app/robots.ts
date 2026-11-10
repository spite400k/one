import type { MetadataRoute } from "next";
import { headers } from "next/headers";
import { DEFAULT_SITE_URL } from "@/lib/siteUrl";
import { isBlockedCrawlHost } from "@/lib/isBlockedCrawlHost";
import { buildAiCrawlerRobotsRules, buildSpamCrawlerRobotsRules } from "@/lib/botControl";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const host = (await headers()).get("host");

  if (isBlockedCrawlHost(host)) {
    return {
      rules: {
        userAgent: "*",
        disallow: "/",
      },
    };
  }

  // Google は Host 指示を未対応のため出力しない（GSC で「ルールが無視されています」になる）。
  // 正規ホストは 301 / canonical / GSC プロパティで制御する。
  return {
    rules: [
      ...buildAiCrawlerRobotsRules(),
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/api/",
          "/admin/",
          "/_vercel/",
          "/_next/",
          "/actress/kana/",
        ],
      },
      ...buildSpamCrawlerRobotsRules(),
    ],
    sitemap: `${DEFAULT_SITE_URL}/sitemap.xml`,
  };
}
