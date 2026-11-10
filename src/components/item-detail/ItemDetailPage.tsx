"use client";

import ItemDetailHero from "./ItemDetailHero";
import ItemDetailBody from "./ItemDetailBody";
import { ItemDetailStateProvider } from "./ItemDetailContext";
import type { ItemDetailPageProps } from "./ItemDetailPage.types";

export type { ItemDetailPageProps } from "./ItemDetailPage.types";

export default function ItemDetailPage({
  item,
  initialLiked,
  initialCount,
  linkableGenreIds = [],
  descriptionText = "",
  initialAiReview = null,
  initialWeeklyRank = null,
  hideDescription = false,
  hideReviewDigest = false,
}: ItemDetailPageProps) {
  return (
    <ItemDetailStateProvider item={item} initialAiReview={initialAiReview}>
      <ItemDetailHero initialWeeklyRank={initialWeeklyRank} />
      <ItemDetailBody
        initialLiked={initialLiked}
        initialCount={initialCount}
        linkableGenreIds={linkableGenreIds}
        descriptionText={descriptionText}
        hideDescription={hideDescription}
        hideReviewDigest={hideReviewDigest}
      />
    </ItemDetailStateProvider>
  );
}
