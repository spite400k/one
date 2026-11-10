import { NextResponse } from "next/server";
import { PostgrestError } from "@supabase/supabase-js";
import { supabaseServer as supabase } from "@/lib/supabaseServer";
import { filterActressesByKanaRow } from "@/lib/actress/kana";
import { resolveActressImageUrl } from "@/lib/actress/resolveActressImageUrl";
import type { MstActress } from "@/types/mstActress";

function filterByQuery(actresses: MstActress[], q?: string | null): MstActress[] {
  const query = q?.trim().toLowerCase();
  if (!query) return actresses;

  return actresses.filter((a) => {
    const targets = [a.name, a.name_kana, a.name_en]
      .filter(Boolean)
      .map((v) => String(v).toLowerCase());
    return targets.some((t) => t.includes(query));
  });
}

export async function GET(req: Request) {
  try {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
      return NextResponse.json({ error: "Supabase configuration missing" }, { status: 500 });
    }

    const { searchParams } = new URL(req.url);
    const page = Math.max(1, Number(searchParams.get("page") || 1));
    const hits = Math.min(60, Math.max(1, Number(searchParams.get("hits") || 30)));
    const kana = searchParams.get("kana");
    const q = searchParams.get("q");

    const { data, error } = await supabase
      .from("mst_actress")
      .select("*")
      .order("name", { ascending: true });

    if (error) {
      const supabaseError = error as PostgrestError;
      console.error("❌ Supabaseエラー:", supabaseError.message);
      return NextResponse.json({ error: "Failed to fetch actresses" }, { status: 500 });
    }

    let actresses = (data ?? []) as MstActress[];
    if (kana) {
      actresses = filterActressesByKanaRow(actresses, kana);
    }
    actresses = filterByQuery(actresses, q);

    const total = actresses.length;
    const start = (page - 1) * hits;
    const pageSlice = actresses.slice(start, start + hits);
    const items = pageSlice.map((actress) => ({
      ...actress,
      image_url: resolveActressImageUrl(actress.image_url, actress.actress_id),
    }));

    return NextResponse.json({
      items,
      hasMore: start + hits < total,
      total,
    });
  } catch (e) {
    console.error("💥 想定外エラー発生:", e);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
