"use client";
import { getBrandPlaceholderPath } from "@/lib/brandImages";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { ShowcaseItem, ShowcaseShelf } from "./showcase";

type Props = {
  shelves: ShowcaseShelf[];
};

/**
 * Netflix 風「巨大数字」付き TOP10 棚。
 * スティッキーなジャンルタブで AV / 素人 / コミック / 同人 を切り替える。
 */
export default function GenreTop10Tabs({ shelves }: Props) {
  const [activeKey, setActiveKey] = useState(shelves[0]?.key);
  const current = shelves.find((s) => s.key === activeKey) ?? shelves[0];

  if (!current) return null;

  return (
    <section aria-label="今週のTOP10" className="min-w-0">
      {/* スティッキータブ */}
      <div className="sticky top-0 z-30 -mx-4 border-b border-white/5 bg-neutral-950/90 px-4 py-2 backdrop-blur md:top-24 md:mx-0 md:rounded-full md:border md:border-white/10">
        <div className="flex min-w-0 items-center gap-2 overflow-x-auto no-scrollbar">
          <span className="mr-1 shrink-0 text-sm font-extrabold tracking-wide text-neutral-400">
            今週の<span className="text-site-accent">TOP10</span>
          </span>
          {shelves.map((s) => {
            const active = s.key === current.key;
            return (
              <button
                key={s.key}
                onClick={() => setActiveKey(s.key)}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-sm font-semibold transition ${
                  active
                    ? "bg-gradient-to-r from-site-primary to-site-primary-hover text-white shadow-lg shadow-site-primary/40"
                    : "bg-neutral-800/80 text-neutral-300 active:scale-95"
                }`}
              >
                {s.label}
              </button>
            );
          })}
        </div>
      </div>

      {current.items.length === 0 ? (
        <p className="mt-6 text-center text-sm text-neutral-500">
          ランキング集計中です
        </p>
      ) : (
        <div className="mt-4 overflow-x-auto no-scrollbar overscroll-x-contain scroll-px-4 snap-x">
          <div className="flex gap-3 pl-1">
            {current.items.map((item) => (
              <RankCard key={item.content_id} item={item} />
            ))}
          </div>
        </div>
      )}

      <div className="mt-3 flex flex-wrap items-center justify-end gap-x-3 gap-y-1 text-sm">
        <Link
          href={current.rankingHref}
          className="font-medium text-site-accent underline underline-offset-4 active:text-site-accent"
        >
          {current.label}ランキングをすべて見る →
        </Link>
        <span className="text-neutral-600" aria-hidden>
          ·
        </span>
        <Link
          href={current.floorHref}
          className="text-neutral-400 underline underline-offset-4 hover:text-neutral-200"
        >
          {current.label}一覧
        </Link>
        <span className="text-neutral-600" aria-hidden>
          ·
        </span>
        <Link
          href={current.genreWeeklyHref}
          className="text-neutral-400 underline underline-offset-4 hover:text-neutral-200"
        >
          ジャンル週間
        </Link>
        {current.key === "videoa" || current.key === "videoc" ? (
          <>
            <span className="text-neutral-600" aria-hidden>
              ·
            </span>
            <Link
              href="/actress"
              className="text-neutral-400 underline underline-offset-4 hover:text-neutral-200"
            >
              女優から探す
            </Link>
          </>
        ) : null}
      </div>
    </section>
  );
}

function RankCard({ item }: { item: ShowcaseItem }) {
  const stroke =
    item.rank === 1
      ? "[-webkit-text-stroke:2px_#fbbf24]"
      : "[-webkit-text-stroke:1.5px_#fb7185]";

  return (
    <Link
      href={item.href}
      className="relative w-[9.5rem] shrink-0 snap-start active:scale-[0.97] transition"
    >
      {/* 巨大数字（カード左に食い込ませる） */}
      <span
        aria-hidden
        className={`pointer-events-none absolute -left-1 bottom-[4.5rem] z-0 select-none text-[4rem] font-black italic leading-none tracking-tighter text-neutral-950 ${stroke}`}
      >
        {item.rank}
      </span>

      <div className="relative z-10 ml-5">
        <div className="relative overflow-hidden rounded-xl shadow-lg shadow-black/50 ring-1 ring-white/10">
          <Image
            src={item.image ?? getBrandPlaceholderPath()}
            alt={item.title}
            width={200}
            height={280}
            unoptimized
            sizes="152px"
            className="h-36 w-full object-cover"
          />
          {item.isNew ? (
            <span className="absolute left-1.5 top-1.5 rounded bg-site-primary px-1.5 py-0.5 text-[10px] font-bold text-white">
              初登場
            </span>
          ) : (item.rankDiff ?? 0) > 0 ? (
            <span className="absolute left-1.5 top-1.5 rounded bg-emerald-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
              ▲ {item.rankDiff}
            </span>
          ) : null}
        </div>

        <p className="mt-2 line-clamp-2 text-xs leading-snug text-neutral-200">
          {item.title}
        </p>
        <div className="mt-1 flex items-center gap-2 text-[11px]">
          {item.reviewAverage != null && item.reviewAverage > 0 && (
            <span className="text-amber-400">★ {item.reviewAverage.toFixed(1)}</span>
          )}
          {item.price != null && (
            <span className="font-bold text-site-accent">
              ¥{item.price.toLocaleString()}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
