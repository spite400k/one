import type { DMMItem } from "@/types/dmm";
import type { DmmAiReviewSummaries } from "./aiReviewTypes";
import type { ProductWeeklyRank } from "@/lib/ranking/productWeeklyRank";

export type ItemDetailPageProps = {
  item: DMMItem;
  initialLiked: boolean;
  initialCount: number;
  linkableGenreIds?: number[];
  descriptionText?: string;
  initialAiReview?: DmmAiReviewSummaries | null;
  initialWeeklyRank?: ProductWeeklyRank | null;
  hideDescription?: boolean;
  hideReviewDigest?: boolean;
};
