import { NextResponse } from "next/server";
import {
  S3Client,
  GetObjectCommand,
  HeadObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { normalizeActressImageUrl } from "@/lib/actress/resolveActressImageUrl";
import { getBrandPlaceholderPath } from "@/lib/brandImages";

const DMM_API_BASE = "https://api.dmm.com/affiliate/v3/ActressSearch";

const s3Configured =
  Boolean(process.env.S3_BUCKET) &&
  Boolean(process.env.S3_REGION) &&
  Boolean(process.env.S3_ACCESS_KEY) &&
  Boolean(process.env.S3_SECRET_KEY);

const s3 = s3Configured
  ? new S3Client({
      region: process.env.S3_REGION!,
      credentials: {
        accessKeyId: process.env.S3_ACCESS_KEY!,
        secretAccessKey: process.env.S3_SECRET_KEY!,
      },
    })
  : null;

function isValidActressId(id: string): boolean {
  const n = Number(id);
  return Number.isInteger(n) && n > 0 && n <= 999_999_999;
}

async function resolveFromS3(actressId: string): Promise<string | null> {
  if (!s3) return null;

  const key = `actress/${actressId}.jpg`;
  try {
    await s3.send(
      new HeadObjectCommand({
        Bucket: process.env.S3_BUCKET!,
        Key: key,
      }),
    );
    return getSignedUrl(
      s3,
      new GetObjectCommand({
        Bucket: process.env.S3_BUCKET!,
        Key: key,
      }),
      { expiresIn: 3600 },
    );
  } catch {
    return null;
  }
}

async function resolveFromDmm(actressId: string): Promise<string | null> {
  const apiId = process.env.DMM_API_ID;
  const affiliateId = process.env.DMM_AFFILIATE_ID;
  if (!apiId || !affiliateId) return null;

  const params = new URLSearchParams({
    api_id: apiId,
    affiliate_id: affiliateId,
    actress_id: actressId,
    output: "json",
  });

  try {
    const res = await fetch(`${DMM_API_BASE}?${params.toString()}`, {
      next: { revalidate: 3600 },
    });
    if (!res.ok) return null;

    const json = await res.json();
    const actress = json?.result?.actress?.[0];
    const raw =
      actress?.imageURL?.large ||
      actress?.imageURL?.small ||
      actress?.image_url ||
      null;

    return normalizeActressImageUrl(raw) ?? null;
  } catch {
    return null;
  }
}

function redirectTo(target: string, req: Request): NextResponse {
  const absolute =
    target.startsWith("http://") || target.startsWith("https://")
      ? target
      : new URL(target, req.url).toString();

  return NextResponse.redirect(absolute, {
    status: 302,
    headers: {
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(req: Request, context: RouteContext) {
  const { id } = await context.params;

  if (!isValidActressId(id)) {
    return NextResponse.json({ error: "Invalid actress id" }, { status: 400 });
  }

  const s3Url = await resolveFromS3(id);
  if (s3Url) return redirectTo(s3Url, req);

  const dmmUrl = await resolveFromDmm(id);
  if (dmmUrl) return redirectTo(dmmUrl, req);

  return redirectTo(getBrandPlaceholderPath(), req);
}
