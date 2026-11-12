"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import ManualCampaignCard from "@/components/campaigns/ManualCampaignCard";
import type { ManualCampaignRow } from "@/lib/manualCampaigns";

type Props = {
  campaigns: ManualCampaignRow[];
  headingId?: string;
  showViewAllLink?: boolean;
  /** 一定間隔で横スクロール（トップページ向け） */
  autoScroll?: boolean;
  autoScrollIntervalMs?: number;
};

const DEFAULT_AUTO_SCROLL_INTERVAL_MS = 5000;

function getScrollStep(container: HTMLElement): number {
  const first = container.firstElementChild as HTMLElement | null;
  if (!first) return 0;
  const style = getComputedStyle(container);
  const gap = parseFloat(style.columnGap || style.gap || "0") || 0;
  return first.offsetWidth + gap;
}

export default function ManualCampaignsSection({
  campaigns,
  headingId = "manual-campaigns-heading",
  showViewAllLink = false,
  autoScroll = false,
  autoScrollIntervalMs = DEFAULT_AUTO_SCROLL_INTERVAL_MS,
}: Props) {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [scrollEl, setScrollEl] = useState<HTMLDivElement | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  const setScrollContainerRef = useCallback((node: HTMLDivElement | null) => {
    scrollRef.current = node;
    setScrollEl(node);
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(mq.matches);
    const handler = (event: MediaQueryListEvent) =>
      setPrefersReducedMotion(event.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  const shouldAutoScroll =
    autoScroll &&
    campaigns.length > 1 &&
    !isPaused &&
    !prefersReducedMotion;

  useEffect(() => {
    if (!shouldAutoScroll || !scrollEl) return;

    const scrollToNext = () => {
      const el = scrollRef.current;
      if (!el) return;

      const step = getScrollStep(el);
      if (step <= 0) return;

      const maxScroll = el.scrollWidth - el.clientWidth;
      if (maxScroll <= 1) return;

      if (el.scrollLeft >= maxScroll - 2) {
        el.scrollTo({ left: 0, behavior: "smooth" });
      } else {
        el.scrollTo({ left: el.scrollLeft + step, behavior: "smooth" });
      }
    };

    const startId = window.setTimeout(scrollToNext, 800);
    const id = window.setInterval(scrollToNext, autoScrollIntervalMs);

    return () => {
      window.clearTimeout(startId);
      window.clearInterval(id);
    };
  }, [shouldAutoScroll, autoScrollIntervalMs, campaigns.length, scrollEl]);

  if (campaigns.length === 0) return null;

  const campaignList = autoScroll ? (
    <div
      ref={setScrollContainerRef}
      className="flex gap-4 overflow-x-auto scroll-smooth snap-x snap-mandatory [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onPointerDown={() => setIsPaused(true)}
      onPointerUp={() => setIsPaused(false)}
      onPointerCancel={() => setIsPaused(false)}
    >
      {campaigns.map((c) => (
        <div
          key={c.id}
          className="w-[calc((100%-1rem)/1.15)] shrink-0 snap-start"
        >
          <ManualCampaignCard campaign={c} />
        </div>
      ))}
    </div>
  ) : (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {campaigns.map((c) => (
        <ManualCampaignCard key={c.id} campaign={c} />
      ))}
    </div>
  );

  return (
    <section className="elev-1 px-4 py-6 sm:px-6" aria-labelledby={headingId}>
      <div className="mb-6 flex flex-col items-center gap-2 sm:flex-row sm:justify-between sm:items-end">
        <div className="text-center sm:text-left">
          <h2 id={headingId} className="text-xl font-bold text-neutral-100">
            開催中キャンペーン
          </h2>
          <p className="mt-1 text-sm text-neutral-400">
            FANZAで開催中のセール・特典情報
          </p>
        </div>
        {showViewAllLink && (
          <Link
            href="/campaigns"
            className="shrink-0 text-sm font-medium text-site-accent underline underline-offset-2 transition hover:text-site-accent"
          >
            すべてのセールを見る
          </Link>
        )}
      </div>

      {campaignList}
    </section>
  );
}
