"use client";

import { useMemo } from "react";
import dynamic from "next/dynamic";
import type { DMMItem } from "@/types/dmm";
import {
  normalizeActressForRelated,
  pickRandomActressNameForRelated,
} from "@/lib/normalizeActressForRelated";
import {
  buildActressLinksFromItem,
  pickActressLinkByName,
} from "@/lib/actress/buildActressLinksFromItem";
import { getSiteConfig } from "@/lib/siteConfig";

const RelatedCarousel = dynamic(
  () => import("@/components/util/RelatedCarousel"),
  {
    loading: () => (
      <div className="h-40 rounded-lg bg-muted/30 animate-pulse" aria-hidden />
    ),
    ssr: false,
  }
);

type Props = {
  item: DMMItem;
};

/**
 * 関連作品カルーセル（チャンク分割 + 親でビューポート遅延後にマウント）
 */
export default function ItemDetailRelatedCarousels({ item }: Props) {
  const floor = item.floor ?? "";
  const actressLinks = useMemo(
    () => buildActressLinksFromItem(item),
    [item],
  );
  const actressNameForRelated = useMemo(
    () =>
      pickRandomActressNameForRelated(
        normalizeActressForRelated(item.actress)
      ),
    [item.actress]
  );
  const actressProfileId = useMemo(() => {
    if (!getSiteConfig().features.showActressHub) return undefined;
    return pickActressLinkByName(actressLinks, actressNameForRelated)?.id;
  }, [actressLinks, actressNameForRelated]);

  return (
    <div className="space-y-6">
      {actressNameForRelated && (
        <RelatedCarousel
          type="actress"
          value={actressNameForRelated}
          excludeId={item.content_id}
          floor={floor}
          actressProfileId={actressProfileId}
        />
      )}
      {item.series && (
        <RelatedCarousel
          type="series"
          value={item.series}
          excludeId={item.content_id}
          floor={floor}
        />
      )}
      {item.genres && item.genres.length > 0 && (() => {
        const randomIndex = Math.floor(Math.random() * item.genres.length);
        const randomGenre = item.genres[randomIndex];
        return (
          <RelatedCarousel
            type="genre"
            value={randomGenre}
            excludeId={item.content_id}
            floor={floor}
          />
        );
      })()}
      {item.maker && (
        <RelatedCarousel
          type="maker"
          value={item.maker}
          excludeId={item.content_id}
          floor={floor}
        />
      )}
      {item.label && (
        <RelatedCarousel
          type="label"
          value={item.label}
          excludeId={item.content_id}
          floor={floor}
        />
      )}
    </div>
  );
}
