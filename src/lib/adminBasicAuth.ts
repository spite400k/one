import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/** `/admin/*` とアフィリエイト集計 API を Basic 認証対象にする */
export function requiresAdminAuth(pathname: string): boolean {
  return (
    pathname.startsWith("/admin") ||
    pathname.startsWith("/api/ranking/affiliate")
  );
}

/**
 * Edge 対応の HTTP Basic 認証。
 * ADMIN_USER / ADMIN_PASSWORD 未設定時は fail-closed（常に拒否）。
 * Node crypto は使わない（atob のみ）。
 */
export function isAuthorizedAdmin(request: NextRequest): boolean {
  const user = process.env.ADMIN_USER;
  const password = process.env.ADMIN_PASSWORD;
  if (!user || !password) {
    return false;
  }

  const header = request.headers.get("authorization");
  if (!header || !header.startsWith("Basic ")) {
    return false;
  }

  let decoded: string;
  try {
    decoded = atob(header.slice(6));
  } catch {
    return false;
  }

  const colon = decoded.indexOf(":");
  if (colon < 0) {
    return false;
  }

  const givenUser = decoded.slice(0, colon);
  const givenPassword = decoded.slice(colon + 1);
  return givenUser === user && givenPassword === password;
}

export function unauthorizedBasicAuthResponse(): NextResponse {
  return new NextResponse("Authentication required", {
    status: 401,
    headers: {
      "WWW-Authenticate": 'Basic realm="Admin", charset="UTF-8"',
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
