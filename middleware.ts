import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import {
  buildCanonicalSiteUrl,
  isBlockedCrawlHost,
  shouldRedirectToCanonicalHost,
} from "@/lib/isBlockedCrawlHost";
import { shouldDenyAccess } from "@/lib/accessGate";
import {
  resolveCountryCodeFromHeaders,
  VISITOR_COUNTRY_COOKIE,
} from "@/lib/geoCountry";
import {
  isDisallowedSpamCrawler,
  isHighNoiseCountry,
  looksLikeAutomatedClient,
} from "@/lib/botControl";
import { shouldRejectDirectOriginAccess } from "@/lib/cloudflareRequest";
import { resolveLegacyPath } from "@/lib/seo/legacyPathRedirect";
import { resolveGenreAxisRankingPath } from "@/lib/seo/genreAxisRankingRedirect";
import {
  isAuthorizedAdmin,
  requiresAdminAuth,
  unauthorizedBasicAuthResponse,
} from "@/lib/adminBasicAuth";

const SECURITY_HEADERS: Record<string, string> = {
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
};

function redirectToCanonical(
  pathname: string,
  search: string,
): NextResponse {
  return NextResponse.redirect(buildCanonicalSiteUrl(pathname, search), 301);
}

function gone(): NextResponse {
  return new NextResponse("Gone", {
    status: 410,
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}

function forbidden(): NextResponse {
  return new NextResponse("Forbidden", {
    status: 403,
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}

/** WAF をすり抜けたリクエスト向け。キャッシュさせない。 */
function accessDenied(): NextResponse {
  return new NextResponse("Forbidden", {
    status: 403,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

/**
 * robots.txt を無視するスパムクローラーを UA で遮断。
 * 追加で BOT_SOFT_BLOCK_NOISE_COUNTRIES=1 のとき、
 * CN/SG/RU 等からの「明らかに自動化された UA」も 403。
 */
function shouldBlockByBotPolicy(request: NextRequest): boolean {
  const ua = request.headers.get("user-agent");

  if (isDisallowedSpamCrawler(ua)) {
    return true;
  }

  const softBlockEnabled =
    process.env.BOT_SOFT_BLOCK_NOISE_COUNTRIES === "1" ||
    process.env.BOT_SOFT_BLOCK_NOISE_COUNTRIES === "true";

  if (!softBlockEnabled) {
    return false;
  }

  const country = resolveCountryCodeFromHeaders(request.headers);
  return isHighNoiseCountry(country) && looksLikeAutomatedClient(ua);
}

function resolveRequestHost(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
  return forwarded || request.headers.get("host") || request.nextUrl.host;
}

export function middleware(request: NextRequest) {
  const host = resolveRequestHost(request);
  const path = request.nextUrl.pathname;
  const search = request.nextUrl.search;
  const legacyPath = resolveLegacyPath(path);
  const afterLegacy = legacyPath ?? path;
  const genreAxisPath = resolveGenreAxisRankingPath(afterLegacy);
  const canonicalPath = genreAxisPath ?? afterLegacy;
  const needsApexRedirect = shouldRedirectToCanonicalHost(host);
  const needsPathRedirect = legacyPath !== null || genreAxisPath !== null;

  // bltl / av: 拒否・www転送より先に 410。永続リダイレクトはクロール予算を溶かすため。
  if (isBlockedCrawlHost(host)) {
    if (path === "/robots.txt") {
      return new NextResponse("User-agent: *\nDisallow: /\n", {
        status: 200,
        headers: { "Content-Type": "text/plain; charset=utf-8" },
      });
    }
    return gone();
  }

  // apex / レガシーパスは国外ゲートより先に 301。
  // GSC の apex・旧パス 403 を避け、正規 URL へ寄せてからアクセス制御する。
  if (needsApexRedirect || needsPathRedirect) {
    return redirectToCanonical(canonicalPath, search);
  }

  // vercel.json の mitigate deny と同じ条件。正規ホスト上でページ生成より前に返す。
  if (shouldDenyAccess(request.headers)) {
    return accessDenied();
  }

  // 管理者エリア: HTTP Basic 認証（未設定は fail-closed）
  if (requiresAdminAuth(path) && !isAuthorizedAdmin(request)) {
    return unauthorizedBasicAuthResponse();
  }

  // Cloudflare バイパス（Vercel 直アクセス）を拒否。WAF 回避防止。
  if (shouldRejectDirectOriginAccess(request.headers, host, path)) {
    return forbidden();
  }

  // 静的 robots.txt / sitemap / 検証ファイルはスパムUAでも取得可（方針伝達のため）
  const isPolicyAsset =
    path === "/robots.txt" ||
    path.startsWith("/sitemap") ||
    path.endsWith(".txt");

  if (!isPolicyAsset && shouldBlockByBotPolicy(request)) {
    return forbidden();
  }

  const response = NextResponse.next();

  for (const [key, value] of Object.entries(SECURITY_HEADERS)) {
    response.headers.set(key, value);
  }

  const countryCode = resolveCountryCodeFromHeaders(request.headers);
  if (countryCode) {
    response.cookies.set(VISITOR_COUNTRY_COOKIE, countryCode, {
      path: "/",
      maxAge: 60 * 60 * 24,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
    });
  }

  // metadata の alternates.canonical（パスのみ）と揃え、クエリ付きURLを正規にしない
  response.headers.set(
    "Link",
    `<${buildCanonicalSiteUrl(path)}>; rel="canonical"`,
  );

  if (path.startsWith("/api/dmm/image")) {
    const referer = request.headers.get("referer");
    const isSameOrigin = !referer || (host && referer.includes(host));

    if (!isSameOrigin && process.env.NODE_ENV === "production") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
  }

  return response;
}

export const config = {
  matcher: [
    // `/` 単体は一部環境で下のパターンに載らないことがあるため明示
    "/",
    "/((?!_next/static|_next/image|favicon.ico|manifest.json|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
