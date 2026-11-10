import { NextResponse } from "next/server";
import {
  S3Client,
  GetObjectCommand,
  HeadObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import {
  isValidContentId,
  isValidFloor,
  MAX_SAMPLE_IMAGE_COUNT,
} from "@/lib/apiValidation";
import { supabaseServer } from "@/lib/supabaseServer";

const S3_BUCKET = process.env.S3_BUCKET!;
const S3_REGION = process.env.S3_REGION!;
const S3_ACCESS_KEY = process.env.S3_ACCESS_KEY!;
const S3_SECRET_KEY = process.env.S3_SECRET_KEY!;

const s3 = new S3Client({
  region: S3_REGION,
  credentials: {
    accessKeyId: S3_ACCESS_KEY,
    secretAccessKey: S3_SECRET_KEY,
  },
});

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);

  const floor = searchParams.get("floor") || "";
  const contentId = searchParams.get("contentId") || "";
  const total = Math.min(
    Math.max(Number(searchParams.get("total") || "10"), 1),
    MAX_SAMPLE_IMAGE_COUNT,
  );

  if (!floor || !contentId) {
    return NextResponse.json(
      { error: "floor と contentId は必須です" },
      { status: 400 },
    );
  }

  if (!isValidFloor(floor) || !isValidContentId(contentId)) {
    return NextResponse.json(
      { error: "無効な floor または contentId です" },
      { status: 400 },
    );
  }

  const { data: itemExists } = await supabaseServer
    .from("vw_posted_dmm_items")
    .select("content_id")
    .eq("content_id", contentId)
    .eq("floor", floor)
    .limit(1)
    .maybeSingle();

  if (!itemExists) {
    return NextResponse.json({ error: "Item not found" }, { status: 404 });
  }

  try {
    const images: string[] = [];

    for (let i = 1; i <= total; i++) {
      const idx = String(i).padStart(2, "0");
      const key = `${floor}/${contentId}/${contentId}_${idx}.webp`;

      try {
        await s3.send(
          new HeadObjectCommand({
            Bucket: S3_BUCKET,
            Key: key,
          }),
        );
      } catch {
        continue;
      }

      const url = await getSignedUrl(
        s3,
        new GetObjectCommand({
          Bucket: S3_BUCKET,
          Key: key,
        }),
        { expiresIn: 3600 },
      );

      images.push(url);
    }

    return NextResponse.json({ images });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json(
      { error: "S3 画像取得に失敗", detail: message || "不明" },
      { status: 500 },
    );
  }
}
