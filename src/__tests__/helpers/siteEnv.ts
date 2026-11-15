import { vi } from "vitest";

/**
 * 旧ポータル（www.fanzaportal.com）前提のホスト／canonical テスト用。
 * seo.siteUrl があるサイトでは legacy env が上書きされるため、
 * siteUrl 未設定のサイト ID（bishojo-av）に切り替える。
 */
export function stubFanzaPortalSiteEnv() {
  vi.stubEnv("NEXT_PUBLIC_SITE_ID", "bishojo-av");
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://www.fanzaportal.com");
}
