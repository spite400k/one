import { NextRequest, NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabaseServer";
import { resolveConfiguredSiteId } from "@/lib/siteConfig";
import {
  checkRateLimit,
  getClientIp,
  isValidAccessType,
  isValidContentId,
  isValidScreenId,
} from "@/lib/apiValidation";

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);

  if (!checkRateLimit(`access:${ip}`, 120, 60_000)) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  const body = await req.json();
  const { item_id, access_type, screen_id, user_id } = body;

  if (!access_type || !isValidAccessType(access_type)) {
    return NextResponse.json({ error: "Invalid access_type" }, { status: 400 });
  }

  if (!screen_id || !isValidScreenId(screen_id)) {
    return NextResponse.json({ error: "Invalid screen_id" }, { status: 400 });
  }

  const itemId =
    item_id && item_id !== "none"
      ? isValidContentId(item_id)
        ? item_id
        : null
      : null;

  if (item_id && item_id !== "none" && !itemId) {
    return NextResponse.json({ error: "Invalid item_id" }, { status: 400 });
  }

  const user_agent = req.headers.get("user-agent") || "unknown";

  const { error } = await supabaseServer.from("trn_access_history").insert({
    item_id: itemId || "none",
    access_type,
    screen_id,
    accessed_at: new Date().toISOString(),
    user_id: user_id || null,
    ip_address: ip,
    user_agent,
    site_id: resolveConfiguredSiteId(),
  });

  if (error) {
    console.error("Failed to log access history:", error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 },
    );
  }

  return NextResponse.json({ success: true });
}
