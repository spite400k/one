import { NextResponse } from "next/server";
import { supabaseServer as supabase } from "@/lib/supabaseServer";
import { isValidContentId, isValidFloor } from "@/lib/apiValidation";

/**
 * Supabase Storage ?? comic ?????????API
 * ?: /api/dmm/comic?floor=comic&contentId=b061bangl02340
 */
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const floor = searchParams.get("floor") || "";
  const contentId = searchParams.get("contentId") || "";

  if (!floor || !contentId) {
    return NextResponse.json(
      { error: "floor ? contentId ?????" },
      { status: 400 },
    );
  }

  if (!isValidFloor(floor) || !isValidContentId(contentId)) {
    return NextResponse.json(
      { error: "??? floor ??? contentId ??" },
      { status: 400 },
    );
  }

  try {
    const { data, error } = await supabase.storage
      .from("dmm-images2")
      .list(`${floor}/${contentId}`, { limit: 100 });

    if (error) {
      console.error("[DMM_API] Supabase list error:", error.message);
      return NextResponse.json(
        { error: "Storage list ?????", detail: error.message },
        { status: 500 },
      );
    }

    if (!data || data.length === 0) {
      return NextResponse.json({ images: [] });
    }

    const imageFiles = data.filter((f) =>
      f.name.match(/\.(jpg|jpeg|png|webp)$/i),
    );

    const images = imageFiles
      .map(
        (file) =>
          supabase.storage
            .from("dmm-images2")
            .getPublicUrl(`${floor}/${contentId}/${file.name}`).data
            .publicUrl,
      )
      .sort((a, b) => a.localeCompare(b));

    return NextResponse.json({ images });
  } catch (error: unknown) {
    const err = error as Error;
    console.error("[DMM_API] error:", err.message || err);
    return NextResponse.json(
      { error: "???????????", detail: err.message || "??????" },
      { status: 500 },
    );
  }
}
