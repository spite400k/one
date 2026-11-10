import { NextResponse } from "next/server";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { withServerPerf } from "@/lib/serverPerf";
import { fetchAiReviewSummaries } from "@/lib/item/fetchAiReviewSummaries";

export const revalidate = 3600;

let supabaseSingleton: SupabaseClient | null = null;

function getSupabase(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    return null;
  }
  if (!supabaseSingleton) {
    supabaseSingleton = createClient(url, key);
  }
  return supabaseSingleton;
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ content_id: string }> },
) {
  return withServerPerf("api:ai-review", async () => {
    try {
      const supabase = getSupabase();
      if (!supabase) {
        console.error(
          "[ai-review] NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY is missing",
        );
        return NextResponse.json(
          { error: "Server database is not configured" },
          { status: 503 },
        );
      }

      const { content_id } = await context.params;
      const result = await fetchAiReviewSummaries(supabase, content_id);

      if (!result.ok) {
        return NextResponse.json(
          {
            error: result.error,
            ...(result.detail ? { detail: result.detail } : {}),
          },
          { status: result.status },
        );
      }

      return NextResponse.json(result.data, {
        headers: {
          "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
        },
      });
    } catch (e) {
      console.error("[ai-review] unexpected:", e);
      return NextResponse.json(
        {
          error: "Internal error",
          detail: e instanceof Error ? e.message : String(e),
        },
        { status: 500 },
      );
    }
  }, 150);
}
