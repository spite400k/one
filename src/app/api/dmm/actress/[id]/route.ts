// /api/dmm/actress/[id]
import { supabaseServer as supabase } from "@/lib/supabaseServer";
import { NextResponse } from "next/server";

const DMM_API_BASE = "https://api.dmm.com/affiliate/v3/ActressSearch";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const params = new URLSearchParams();

  const apiId = process.env.DMM_API_ID;
  const affiliateId = process.env.DMM_AFFILIATE_ID;

  if (!apiId || !affiliateId) {
    return NextResponse.json(
      { error: "DMM_API_ID or DMM_AFFILIATE_ID is not set" },
      { status: 500 }
    );
  }

  interface DMMActressItem {
    id: string;
    name: string;
    ruby?: string;
    bust?: string;
    cup?: string;
    waist?: string;
    hip?: string;
    height?: string;
    birthday?: string;
    blood_type?: string;
    hobby?: string;
    prefectures?: string;
    imageURL?: {
      small?: string;
      large?: string;
    };
    listURL?: {
      digital?: string;
      monthly?: string;
      mono?: string;
    };
    x_account?: string | null;

    // ★ AI解説
    ai_summary?: string | null;
    ai_career?: string | null;
    ai_appeal?: string | null;
  }

  interface ActressExtra {
    x_account: string | null;
    ai_summary: string | null;
    ai_career: string | null;
    ai_appeal: string | null;
  }

  params.set("api_id", apiId);
  params.set("affiliate_id", affiliateId);

  const allowedParams = [
    "initial",
    "actress_id",
    "keyword",
    "gte_bust",
    "lte_bust",
    "gte_waist",
    "lte_waist",
    "gte_hip",
    "lte_hip",
    "gte_height",
    "lte_height",
    "gte_birthday",
    "lte_birthday",
    "hits",
    "offset",
    "sort",
    "output",
    "callback",
  ] as const;

  for (const key of allowedParams) {
    const value = url.searchParams.get(key);
    if (value) params.set(key, value);
  }

  const ageParam = url.searchParams.get("age");
  if (ageParam) {
    const age = Number(ageParam);
    if (!Number.isNaN(age)) {
      const now = new Date();
      const birthYear = now.getFullYear() - age;

      if (!params.has("gte_birthday"))
        params.set("gte_birthday", `${birthYear}-01-01`);
      if (!params.has("lte_birthday"))
        params.set("lte_birthday", `${birthYear}-12-31`);
    }
  }

  if (!params.has("output")) params.set("output", "json");

  const requestUrl = `${DMM_API_BASE}?${params.toString()}`;

  try {
    const res = await fetch(requestUrl, { next: { revalidate: 3600 } });
    if (!res.ok) {
      return NextResponse.json(
        { error: `DMM API failed (${res.statusText})` },
        { status: res.status }
      );
    }

    const data = await res.json();
    const actresses: DMMActressItem[] = data?.result?.actress ?? [];

    // ★ actress_id リスト取得
    const ids = actresses
      .map((a) => Number(a.id))
      .filter((n) => Number.isFinite(n));

    let extraMap: Record<number, ActressExtra> = {};

    if (ids.length > 0) {
      const { data: dbRows, error } = await supabase
        .from("mst_actress")
        .select(
          "actress_id, x_account, ai_summary, ai_career, ai_appeal"
        )
        .eq("actress_id", ids);

      if (error) {
        console.error("Supabase Error:", error);
      }

      if (dbRows) {
        extraMap = Object.fromEntries(
          dbRows.map((row) => [
            row.actress_id,
            {
              x_account: row.x_account ?? null,
              ai_summary: row.ai_summary ?? null,
              ai_career: row.ai_career ?? null,
              ai_appeal: row.ai_appeal ?? null,
            },
          ])
        );
      }
    }

    // ★ DMMデータ + DBデータをマージ
    const merged = actresses.map((a) => {
      const extra = extraMap[Number(a.id)];

      return {
        ...a,
        x_account: extra?.x_account ?? null,
        ai_summary: extra?.ai_summary ?? null,
        ai_career: extra?.ai_career ?? null,
        ai_appeal: extra?.ai_appeal ?? null,
      };
    });

    // console.log("Merged actress data with AI profile"+ JSON.stringify(merged, null, 2));

    return NextResponse.json({
      ...data,
      result: {
        ...data.result,
        actress: merged,
      },
    });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}