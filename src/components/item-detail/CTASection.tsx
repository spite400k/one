"use client";

import Link from "next/link";
import type { DMMItem } from "@/types/dmm";
import { trackAffiliateClick } from "@/lib/gtag";
import { sendAccessLog } from "@/lib/sendAccessLog";

type Props = {
  item: DMMItem;
  variant: "middle" | "bottom";
  onFreeSample: () => void;
};

export default function CTASection({ item, variant, onFreeSample }: Props) {
  const isBottom = variant === "bottom";

  const onPurchase = () => {
    sendAccessLog({
      accessType: "button_click",
      screenId: isBottom ? "ItemDetailCTABottom" : "ItemDetailCTAMiddle",
      itemId: item.content_id,
    });
    trackAffiliateClick(item.title, item.content_id);
  };

  const onSample = () => {
    sendAccessLog({
      accessType: "button_click",
      screenId: isBottom ? "ItemDetailSampleBottom" : "ItemDetailSampleMiddle",
      itemId: item.content_id,
    });
    onFreeSample();
  };

  return (
    <section
      className={`elev-1 w-full bg-linear-to-br from-site-surface to-site-bg px-6 py-10 ${
        isBottom ? "mt-20" : "mt-16"
      }`}
    >
      <div className="mx-auto max-w-2xl text-center">
        <h2 className="text-xl font-bold text-site-fg">
          {isBottom
            ? "気になったら、公式で完了までスムーズに"
            : "作品の続きは公式サイトで"}
        </h2>
        <p className="mt-2 text-sm text-site-muted">
          {isBottom
            ? "限定セールや特典は公式の表示が最新です"
            : "無料サンプルで雰囲気を確かめてから購入できます"}
        </p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <button
            type="button"
            onClick={onSample}
            className="elev-3 border-sky-600/50 bg-sky-500/15 px-6 py-4 text-2xl font-semibold text-sky-800 transition hover:bg-sky-500/25 dark:border-sky-500/40 dark:text-sky-200 sm:min-w-[200px]"
          >
            無料サンプルを見る
          </button>
          {item.affiliate_url ? (
            <a
              href={item.affiliate_url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={onPurchase}
              className="rounded-xl bg-site-primary px-6 py-4 text-center text-2xl font-bold text-white shadow-md shadow-site-primary/25 transition hover:bg-site-primary-hover sm:min-w-[200px]"
            >
              今すぐ購入する
            </a>
          ) : null}
        </div>

        <p className="mt-5 text-sm text-neutral-500">
          月額見放題も検討するなら{" "}
          <Link
            href="/dmm-premium"
            className="text-orange-700 underline underline-offset-2 hover:text-orange-600 dark:text-orange-400 dark:hover:text-orange-300"
          >
            DMMプレミアムの特典を見る
          </Link>
        </p>
      </div>
    </section>
  );
}
