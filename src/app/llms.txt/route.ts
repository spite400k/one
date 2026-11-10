import { headers } from "next/headers";
import { buildLlmsTxt } from "@/lib/seo/buildLlmsTxt";
import { isBlockedCrawlHost } from "@/lib/isBlockedCrawlHost";

export async function GET() {
  const host = (await headers()).get("host");
  if (isBlockedCrawlHost(host)) {
    return new Response("Not found\n", {
      status: 404,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  return new Response(buildLlmsTxt(), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
