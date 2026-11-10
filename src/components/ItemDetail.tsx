import type { DMMItem } from "@/types/dmm";
import ItemDetailSeoSection from "./item-detail/ItemDetailSeoSection";
import ItemDetailHero from "./item-detail/ItemDetailHero";
import ItemDetailBody from "./item-detail/ItemDetailBody";
import { ItemDetailStateProvider } from "./item-detail/ItemDetailContext";
import { filterLinkableGenreIds } from "@/lib/seo/filterLinkableGenreIds";
import { supabaseServer } from "@/lib/supabaseServer";
import { fetchAiReviewSummaries } from "@/lib/item/fetchAiReviewSummaries";
import { getProductDetailWeeklyRank } from "@/lib/seo/productDetailWithWeeklyRank";
import { ITEM_DETAIL_ARTICLE_CLASS } from "./item-detail/itemDetailLayout";
import type { DmmAiReviewSummaries } from "@/components/item-detail/aiReviewTypes";

type Props = {
  item: DMMItem;
  initialLiked: boolean;
  initialCount: number;
  descriptionText: string;
};

/**
 * サーバー: article 直下に SEO / ヒーロー / 本文を並べ、grid-template-areas で表示順を制御。
 */
export default async function ItemDetail({
  item,
  initialLiked,
  initialCount,
  descriptionText,
}: Props) {
  const lcpImageUrl = item.image_large_url || item.image_small_url || null;

  const [linkableGenreIds, aiReviewResult, weeklyRank] = await Promise.all([
    filterLinkableGenreIds(item.genre_ids ?? []),
    fetchAiReviewSummaries(supabaseServer, item.content_id),
    getProductDetailWeeklyRank(item),
  ]);

  const initialAiReview: DmmAiReviewSummaries | null = aiReviewResult.ok
    ? aiReviewResult.data
    : null;

  const hideDescription = descriptionText.trim().length > 0;
  const hideReviewDigest = Boolean(initialAiReview?.review_digest?.trim());

  return (
    <>
      {lcpImageUrl && (
        <link rel="preload" as="image" href={lcpImageUrl} fetchPriority="high" />
      )}
      <main id="item-detail" className="max-w-6xl mx-auto px-4 py-8 sm:px-6 lg:py-12">
        <article
          className={ITEM_DETAIL_ARTICLE_CLASS}
          itemScope
          itemType="https://schema.org/Product"
        >
          <ItemDetailSeoSection
            item={item}
            descriptionText={descriptionText}
            initialAiReview={initialAiReview}
          />
          <ItemDetailStateProvider item={item} initialAiReview={initialAiReview}>
            <ItemDetailHero initialWeeklyRank={weeklyRank} />
            <ItemDetailBody
              initialLiked={initialLiked}
              initialCount={initialCount}
              linkableGenreIds={linkableGenreIds}
              descriptionText={descriptionText}
              hideDescription={hideDescription}
              hideReviewDigest={hideReviewDigest}
            />
          </ItemDetailStateProvider>
        </article>
      </main>
    </>
  );
}
