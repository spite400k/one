"use client";
import { getBrandPlaceholderPath, getBrandPlaceholderSmallPath } from "@/lib/brandImages";

import Image from "next/image";
import AccessLoggerDeferred from "@/components/AccessLoggerDeferred";
import FanzaButton from "@/components/button/FanzaButton";
import PurchaseStickyBox from "./PurchaseStickyBox";
import { useItemDetailContext } from "./ItemDetailContext";
import { ITEM_DETAIL_LAYOUT_AREA } from "./itemDetailLayout";
import type { ProductWeeklyRank } from "@/lib/ranking/productWeeklyRank";
import { sendAccessLog } from "@/lib/sendAccessLog";
import { trackAffiliateClick } from "@/lib/gtag";

type Props = {
  initialWeeklyRank?: ProductWeeklyRank | null;
};

export default function ItemDetailHero({ initialWeeklyRank = null }: Props) {
  const { item, aiReview, handleFreeSample } = useItemDetailContext();

  const onTachiyomiClick = () => {
    sendAccessLog({
      accessType: "button_click",
      screenId: "TachiyomiOverlay",
      itemId: item.content_id,
    });
    trackAffiliateClick(item.title, item.content_id);
  };

  return (
    <div className={ITEM_DETAIL_LAYOUT_AREA.hero}>
      <AccessLoggerDeferred
        accessType="display"
        screenId="ItemDetail"
        itemId={item.content_id}
      />

      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-2 lg:gap-10">
        <div id="item-hero-media" className="min-w-0">
          {item.sample_movie_url ? (
            <div className="relative w-full overflow-hidden rounded-2xl bg-black shadow-xl ring-1 ring-site-border">
              <iframe
                src={item.sample_movie_url}
                title={item.title}
                width={720}
                height={480}
                className="mx-auto block h-[480px] w-full max-w-[720px] border-0"
                scrolling="no"
                allow="autoplay; fullscreen"
                allowFullScreen
                sandbox="allow-scripts allow-same-origin allow-popups"
                referrerPolicy="no-referrer"
              />
            </div>
          ) : item.tachiyomi_affiliate_url ? (
            <div className="overflow-hidden rounded-2xl shadow-xl ring-1 ring-site-border">
              <div className="relative mx-auto w-fit max-w-full">
                <Image
                  src={item.image_large_url || getBrandPlaceholderPath()}
                  alt={item.title}
                  width={720}
                  height={480}
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="h-auto max-h-[min(70vh,520px)] w-full object-contain bg-site-hover"
                  placeholder="blur"
                  blurDataURL={getBrandPlaceholderSmallPath()}
                />
                <a
                  href={item.tachiyomi_affiliate_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={onTachiyomiClick}
                  className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition hover:opacity-100"
                >
                  <span className="rounded-full bg-white text-neutral-950 px-6 py-3 text-sm font-bold shadow-lg">
                    立ち読みを試す
                  </span>
                </a>
              </div>
              {item.affiliate_url && (
                <div className="border-t border-site-border bg-site-surface px-4 py-3">
                  <FanzaButton
                    url={item.affiliate_url}
                    title={item.title}
                    contentId={item.content_id}
                    screenId="FanzaButton"
                  />
                </div>
              )}
            </div>
          ) : (
            <div className="overflow-hidden rounded-2xl bg-site-surface shadow-xl ring-1 ring-site-border">
              <Image
                src={item.image_large_url || getBrandPlaceholderPath()}
                alt={item.title}
                width={960}
                height={720}
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="w-full object-contain"
                placeholder="blur"
                blurDataURL={getBrandPlaceholderSmallPath()}
              />
            </div>
          )}
        </div>

        <div className="lg:sticky lg:top-5 lg:self-start">
          <PurchaseStickyBox
            item={item}
            aiReview={aiReview}
            weeklyRank={initialWeeklyRank}
            onFreeSample={handleFreeSample}
          />
        </div>
      </div>
    </div>
  );
}
