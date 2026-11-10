"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import AccessLoggerDeferred from "@/components/AccessLoggerDeferred";
import SampleImagesViewerLazy from "@/components/util/SampleImagesViewerLazy";
import DeferredViewport from "@/components/util/DeferredViewport";
import ItemDetailRelatedCarouselsLazy from "@/components/ItemDetailRelatedCarouselsLazy";
import ItemInfo from "./ItemInfo";
import AIScoreSection from "./AIScoreSection";
import CTASection from "./CTASection";
import BottomCTA from "./BottomCTA";
import { useItemDetailContext } from "./ItemDetailContext";
import { ITEM_DETAIL_LAYOUT_AREA } from "./itemDetailLayout";
import { sendAccessLog } from "@/lib/sendAccessLog";
import { trackAffiliateClick } from "@/lib/gtag";

type ManualCampaign = {
  id: string;
  title: string;
  description?: string;
  feature_url: string;
  picture_url?: string;
};

type Props = {
  initialLiked: boolean;
  initialCount: number;
  linkableGenreIds?: number[];
  descriptionText?: string;
  hideDescription?: boolean;
  hideReviewDigest?: boolean;
};

export default function ItemDetailBody({
  initialLiked,
  initialCount,
  linkableGenreIds = [],
  descriptionText = "",
  hideDescription = false,
  hideReviewDigest = false,
}: Props) {
  const { item, aiReview, handleFreeSample } = useItemDetailContext();
  const [manualCampaigns, setManualCampaigns] = useState<ManualCampaign[]>([]);

  useEffect(() => {
    const qs = new URLSearchParams();
    if (item.service) qs.set("service", item.service);
    if (item.floor) qs.set("floor", item.floor);
    const url =
      qs.toString().length > 0
        ? `/api/campaigns/manual/list?${qs.toString()}`
        : `/api/campaigns/manual/list`;

    let cancelled = false;
    const load = () => {
      if (cancelled) return;
      fetch(url)
        .then((res) => res.json())
        .then((data: ManualCampaign[]) => {
          if (cancelled) return;
          setManualCampaigns(data);
        })
        .catch((err) => console.error("[ItemDetail] manual error", err));
    };

    let idleHandle: number;
    if (typeof requestIdleCallback === "function") {
      idleHandle = requestIdleCallback(load, { timeout: 3000 });
    } else {
      idleHandle = window.setTimeout(load, 1) as unknown as number;
    }

    return () => {
      cancelled = true;
      if (typeof cancelIdleCallback === "function") {
        cancelIdleCallback(idleHandle);
      } else {
        clearTimeout(idleHandle);
      }
    };
  }, [item.floor, item.service]);

  return (
    <div className={ITEM_DETAIL_LAYOUT_AREA.body}>
      <ItemInfo
        item={item}
        initialLiked={initialLiked}
        initialCount={initialCount}
        linkableGenreIds={linkableGenreIds}
        descriptionText={descriptionText}
        hideDescription={hideDescription}
      />

      <div id="item-sample-gallery" className="scroll-mt-24 pt-12">
        <SampleImagesViewerLazy
          floor={item.floor ?? ""}
          product_id={item.product_id ?? ""}
          affiliateUrl={item.affiliate_url}
          sample_images={item.sample_images}
          title={item.title}
          contentId={item.content_id}
          series={item.series}
          genres={item.genres}
          maker={item.maker}
          label={item.label}
        />
      </div>

      <AIScoreSection
        item={item}
        aiReview={aiReview}
        hideReviewDigest={hideReviewDigest}
      />

      <CTASection item={item} variant="middle" onFreeSample={handleFreeSample} />

      {manualCampaigns.length > 0 && (
        <div className="mt-12 rounded-xl border-2 border-red-500/40 bg-red-500/10 p-5">
          <AccessLoggerDeferred
            accessType="display"
            screenId="ManualCampaign"
            itemId={item.content_id}
          />
          <h3 className="font-bold text-red-400">開催中キャンペーン</h3>
          <div className="mt-3 space-y-2">
            {manualCampaigns.map((c) => (
              <a
                key={c.id}
                href={c.feature_url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  sendAccessLog({
                    accessType: "button_click",
                    screenId: "ManualCampaign",
                    itemId: item.content_id,
                  });
                  trackAffiliateClick(c.title, item.content_id);
                }}
                className="flex gap-3 rounded-lg p-2 transition hover:bg-red-500/20"
              >
                {c.picture_url && (
                  <Image
                    src={c.picture_url}
                    alt={c.title}
                    width={80}
                    height={48}
                    unoptimized
                    className="h-12 w-20 shrink-0 rounded object-cover"
                  />
                )}
                <div>
                  <p className="text-sm font-semibold text-red-300">{c.title}</p>
                  {c.description && (
                    <p className="text-xs text-neutral-300">{c.description}</p>
                  )}
                </div>
              </a>
            ))}
          </div>
        </div>
      )}

      <section className="mt-16 border-t border-white/10 pt-12">
        <h2 className="text-xl font-bold text-neutral-100">関連作品</h2>
        <p className="mt-1 text-sm text-neutral-400">
          あなたへのおすすめ順（順序は今後チューニング予定）
        </p>
        <div className="mt-8">
          <DeferredViewport rootMargin="400px" minHeight="14rem">
            <ItemDetailRelatedCarouselsLazy item={item} />
          </DeferredViewport>
        </div>
      </section>

      <BottomCTA item={item} onFreeSample={handleFreeSample} />
    </div>
  );
}
