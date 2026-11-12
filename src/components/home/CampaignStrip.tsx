"use client";

import Image from "next/image";
import Link from "next/link";
import type { ManualCampaignRow } from "@/lib/manualCampaigns";
import { isValidFanzaUrl } from "@/lib/apiValidation";
import { sendAccessLog } from "@/lib/sendAccessLog";
import { trackAffiliateClick } from "@/lib/gtag";

type Props = {
  campaigns: ManualCampaignRow[];
};

function daysLeft(endAt?: string): number | null {
  if (!endAt) return null;
  const diff = new Date(endAt).getTime() - Date.now();
  if (Number.isNaN(diff)) return null;
  return Math.max(0, Math.ceil(diff / (24 * 60 * 60 * 1000)));
}

/** 開催中セールのダーク横スクロール棚。終了間近はカウントダウンで緊急性を出す */
export default function CampaignStrip({ campaigns }: Props) {
  const valid = campaigns.filter((c) => isValidFanzaUrl(c.feature_url));
  if (valid.length === 0) return null;

  return (
    <section aria-labelledby="home-campaign-strip">
      <div className="mb-3 flex items-baseline justify-between">
        <h2 id="home-campaign-strip" className="text-base font-bold md:text-lg">
          🏷️ 開催中のセール
        </h2>
        <Link
          href="/campaigns"
          className="shrink-0 py-1 text-xs font-medium text-site-accent underline underline-offset-4 md:text-sm"
        >
          すべて見る →
        </Link>
      </div>

      <div className="overflow-x-auto no-scrollbar overscroll-x-contain scroll-px-4 snap-x">
        <div className="flex gap-3">
          {valid.map((c) => {
            const left = daysLeft(c.end_at);
            return (
              <a
                key={c.id}
                href={c.feature_url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  sendAccessLog({
                    accessType: "button_click",
                    screenId: "Campaign",
                    itemId: "none",
                  });
                  trackAffiliateClick(c.title);
                }}
                className="relative w-64 shrink-0 snap-start overflow-hidden rounded-xl ring-1 ring-white/10 transition active:scale-[0.97]"
              >
                <div className="relative h-32">
                  {c.picture_url ? (
                    <Image
                      src={c.picture_url}
                      alt={c.title}
                      fill
                      unoptimized
                      sizes="256px"
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center bg-gradient-to-br from-site-primary via-site-primary-hover to-orange-500">
                      <span className="text-4xl" aria-hidden>
                        🎉
                      </span>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-neutral-950/90 via-neutral-950/20 to-transparent" />

                  <div className="absolute left-2 top-2 flex gap-1.5">
                    <span className="rounded-full bg-site-primary px-2 py-0.5 text-[10px] font-bold text-white shadow">
                      開催中
                    </span>
                    {left != null && left <= 7 && (
                      <span className="rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-extrabold text-neutral-950 shadow">
                        ⏰ あと{left}日
                      </span>
                    )}
                  </div>

                  <p className="absolute inset-x-2 bottom-2 line-clamp-2 text-sm font-bold leading-snug text-white">
                    {c.title}
                  </p>
                </div>
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}
