import type { DMMActress } from "@/types/dmmActress";
import type { ActressWork } from "./fetchActressWorks";
import { isIndexableActressBySignals } from "@/lib/seo/indexingPolicy";

/**
 * sitemap / robots と同一基準で「薄い」女優ページか。
 * AI 解説なし、または出演作品がしきい値未満 → noindex 対象。
 */
export function isThinActressPage(
  actress: DMMActress,
  works: ActressWork[],
): boolean {
  return !isIndexableActressBySignals(
    {
      actress_id: actress.actress_id,
      ai_summary: actress.ai_summary,
      ai_career: actress.ai_career,
      ai_appeal: actress.ai_appeal,
    },
    works.length,
  );
}
