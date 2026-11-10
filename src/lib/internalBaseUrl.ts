import { getSiteUrl } from "@/lib/siteUrl";

/**
 * サーバー側から同一 Next アプリの API を呼ぶときのベース URL。
 * dev で 3000 が使用中だと 3001 などにずれるため PORT を参照する。
 */
export function getInternalBaseUrl(): string {
  if (process.env.NEXT_PUBLIC_SITE_URL) {
    return getSiteUrl();
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }
  const port = process.env.PORT ?? "3000";
  return `http://localhost:${port}`;
}
