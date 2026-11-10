import type { SupabaseClient } from "@supabase/supabase-js";
import { getGenreConfig } from "@/lib/getGenreConfig";
import type { DmmAiReviewSummaries } from "@/components/item-detail/aiReviewTypes";

export type AiReviewFetchResult =
  | { ok: true; data: DmmAiReviewSummaries & Record<string, unknown> }
  | { ok: false; status: 400 | 404 | 500 | 503; error: string; detail?: string };

function calculateFinalScore({
  popularityScore,
  aiScore,
  reviewCount,
  releaseDate,
}: {
  popularityScore: number | null;
  aiScore: number;
  reviewCount: number;
  releaseDate: string | null;
}) {
  const safeAi = Number.isFinite(aiScore) ? aiScore : 0;
  const confidence = Math.min(reviewCount / 10, 1);
  const virtualPopularity = popularityScore ?? safeAi;

  let boost = 0;
  let daysSinceRelease: number | null = null;

  if (releaseDate) {
    const t = new Date(releaseDate).getTime();
    daysSinceRelease = Number.isFinite(t)
      ? (Date.now() - t) / (1000 * 60 * 60 * 24)
      : null;
    if (daysSinceRelease != null) {
      boost = Math.max(10 - daysSinceRelease, 0);
    }
  }

  const finalScore =
    virtualPopularity * confidence + safeAi * (1 - confidence) + boost;

  const rounded = Math.round(finalScore);

  return {
    score: Number.isFinite(rounded) ? rounded : 0,
    confidence,
    boost,
    daysSinceRelease,
  };
}

function getScoreStatus(
  days: number | null,
  reviewCount: number,
): "hidden" | "new" | "developing" | "stable" {
  if (!days) return "new";

  if (days > 180 && reviewCount < 5) return "hidden";
  if (days > 90 && reviewCount < 2) return "hidden";

  if (reviewCount >= 20) return "stable";

  if (reviewCount >= 5) return "developing";

  if (days <= 30) return "new";

  return "developing";
}

function getTrustLevel(reviewCount: number): "low" | "medium" | "high" {
  if (reviewCount >= 10) return "high";
  if (reviewCount >= 3) return "medium";
  return "low";
}

/** AIレビュー本体（API / 作品詳細 SSR 共通） */
export async function fetchAiReviewSummaries(
  supabase: SupabaseClient,
  contentId: string,
): Promise<AiReviewFetchResult> {
  if (!contentId) {
    return { ok: false, status: 400, error: "contentId missing" };
  }

  const [aiRes, scoreRes, itemRes] = await Promise.all([
    supabase
      .from("dmm_ai_review_summaries")
      .select("*")
      .eq("content_id", contentId)
      .maybeSingle(),
    supabase
      .from("trn_dmm_score_history")
      .select("final_score, snapshot_date")
      .eq("content_id", contentId)
      .order("snapshot_date", { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from("vw_posted_dmm_items")
      .select("service, floor")
      .eq("content_id", contentId)
      .maybeSingle(),
  ]);

  if (itemRes.error) {
    console.error("[ai-review] vw_posted_dmm_items:", itemRes.error.message);
    return {
      ok: false,
      status: 500,
      error: "Failed to load item",
      detail: itemRes.error.message,
    };
  }

  if (!itemRes.data) {
    return { ok: false, status: 404, error: "Item not found" };
  }

  if (aiRes.error) {
    console.error(
      "[ai-review] dmm_ai_review_summaries:",
      aiRes.error.message,
      aiRes.error,
    );
  }
  if (scoreRes.error) {
    console.error(
      "[ai-review] trn_dmm_score_history:",
      scoreRes.error.message,
      scoreRes.error,
    );
  }

  const aiRow = aiRes.error ? null : aiRes.data;
  const scoreRow = scoreRes.error ? null : scoreRes.data;

  const genreType = `${itemRes.data.service}_${itemRes.data.floor}`;
  const config = getGenreConfig(genreType);

  const aiTotal = aiRow?.ai_total_score ?? 0;
  const reviewCount = aiRow?.review_count ?? 0;
  const releaseDate = aiRow?.release_date ?? null;

  const result = calculateFinalScore({
    popularityScore: scoreRow?.final_score ?? null,
    aiScore: typeof aiTotal === "number" ? aiTotal : 0,
    reviewCount: typeof reviewCount === "number" ? reviewCount : 0,
    releaseDate: typeof releaseDate === "string" ? releaseDate : null,
  });

  const scoreStatus = getScoreStatus(result.daysSinceRelease, reviewCount);
  const trustLevel = getTrustLevel(reviewCount);
  const showScoreBadge = scoreStatus !== "hidden";

  const hasAiOrHistory = aiRow != null || scoreRow != null;
  const currentScore = hasAiOrHistory
    ? (scoreRow?.final_score ?? result.score)
    : null;

  const data = {
    ...(aiRow ?? {}),

    genre_axis1_label: config.axes[0]?.label ?? "ジャンル軸1",
    genre_axis2_label: config.axes[1]?.label ?? "ジャンル軸2",

    current_score: currentScore,
    score_snapshot_date: scoreRow?.snapshot_date ?? null,

    popularity_score: scoreRow?.final_score ?? null,
    popularity_snapshot_date: scoreRow?.snapshot_date ?? null,

    final_score: result.score,
    confidence: result.confidence,
    boost: result.boost,

    score_status: scoreStatus,
    trust_level: trustLevel,
    days_since_release: result.daysSinceRelease,
    show_score_badge: showScoreBadge,
  } as DmmAiReviewSummaries & Record<string, unknown>;

  return { ok: true, data };
}
