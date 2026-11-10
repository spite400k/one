import type { DMMItem } from "@/types/dmm";
import { buildItemDetailH1 } from "@/lib/seo/buildItemDetailH1";
import type { DmmAiReviewSummaries } from "./aiReviewTypes";

import { ITEM_DETAIL_LAYOUT_AREA } from "./itemDetailLayout";

type Props = {
  item: DMMItem;
  descriptionText: string;
  initialAiReview: DmmAiReviewSummaries | null;
};
/**
 * クローラ向け SSR 本文。DOM では article 先頭、grid-area でヒーロー直下に表示。
 */
export default function ItemDetailSeoSection({
  item,
  descriptionText,
  initialAiReview,
}: Props) {
  const h1Text = buildItemDetailH1(item);
  const trimmedDescription = descriptionText.trim();
  const reviewDigest = initialAiReview?.review_digest?.trim() ?? "";
  const hasSeoBody = trimmedDescription.length > 0 || reviewDigest.length > 0;

  if (!hasSeoBody) {
    return (
      <h1
        id="item-detail-title"
        className={`sr-only ${ITEM_DETAIL_LAYOUT_AREA.seo}`}
        itemProp="name"
      >
        {h1Text}
      </h1>
    );
  }

  return (
    <section
      className={`${ITEM_DETAIL_LAYOUT_AREA.seo} space-y-6 border-t border-white/10 pt-12`}
      aria-label="作品解説"
    >
      <h1 id="item-detail-title" className="sr-only" itemProp="name">
        {h1Text}
      </h1>
      {trimmedDescription.length > 0 && (
        <div>
          <h2 className="text-lg font-bold text-neutral-100">
            {item.title}の見どころ・レビュー・評価
          </h2>
          <p className="mt-3 whitespace-pre-line text-base leading-relaxed text-neutral-300">
            {trimmedDescription}
          </p>
        </div>
      )}
      {reviewDigest.length > 0 && (
        <div className="sr-only" aria-label="レビュー要約">
          <h2>レビュー要約</h2>
          <div>
            {reviewDigest.split("。").filter(Boolean).map((line, i) => (
              <p key={i}>{line}。</p>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
