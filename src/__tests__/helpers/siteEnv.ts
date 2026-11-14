import { vi } from "vitest";

/**
 * 旧ポータル（www.fanzaportal.com）前提のホスト／canonical テスト用。
 * DEFAULT の kyonyu-av は seo.siteUrl があり、legacy env を上書きするため
 * siteUrl 未設定のサイト ID に切り替える。
 */
export function stubFanzaPortalSiteEnv() {
  vi.stubEnv("NEXT_PUBLIC_SITE_ID", "jukujo-av");
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://www.fanzaportal.com");
}
