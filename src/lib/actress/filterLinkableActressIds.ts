import { supabaseServer } from "@/lib/supabaseServer";
import { fetchActressWorks } from "@/lib/actress/fetchActressWorks";
import {
  INDEXING_POLICY,
  isIndexableActressBySignals,
} from "@/lib/seo/indexingPolicy";

/**
 * sitemap / JSON-LD / noindex と同基準で、インデックス可能な女優 ID を返す。
 * （AI 解説あり かつ 出演作品 ≥ MIN_ACTRESS_WORK_COUNT）
 * UI のプロフィールリンク可否には使わない（薄いページは noindex に任せる）。
 */
export async function filterLinkableActressIds(
  ids: readonly (string | number)[],
): Promise<number[]> {
  const unique = [
    ...new Set(
      ids
        .map((id) => Number(id))
        .filter((n) => Number.isFinite(n) && n > 0),
    ),
  ];
  if (unique.length === 0) return [];

  try {
    const { data, error } = await supabaseServer
      .from("mst_actress")
      .select("actress_id, ai_summary, ai_career, ai_appeal")
      .in("actress_id", unique);

    if (error) {
      console.error("[filterLinkableActressIds] mst_actress error:", error);
      return [];
    }

    const linkable: number[] = [];
    await Promise.all(
      (data ?? []).map(async (row) => {
        const works = await fetchActressWorks(
          row.actress_id,
          INDEXING_POLICY.MIN_ACTRESS_WORK_COUNT,
        );
        if (
          isIndexableActressBySignals(
            {
              actress_id: row.actress_id,
              ai_summary: row.ai_summary,
              ai_career: row.ai_career,
              ai_appeal: row.ai_appeal,
            },
            works.length,
          )
        ) {
          linkable.push(Number(row.actress_id));
        }
      }),
    );

    return linkable;
  } catch (e) {
    console.error("[filterLinkableActressIds] fetch failed:", e);
    return [];
  }
}
