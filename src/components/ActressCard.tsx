"use client";
import React from "react";
import Link from "next/link";
import Image from "next/image";
import { MstActress } from "@/types/mstActress";
import { resolveActressImageUrl } from "@/lib/actress/resolveActressImageUrl";

interface ItemCardProps {
  item: MstActress;
  type: string;
  /** グリッド先頭のみ true。全件 high にすると帯域・LCP が悪化する */
  highPriority?: boolean;
}

export default function ItemCard({
  item,
  type,
  highPriority = false,
}: ItemCardProps) {
  return (
    <Link
      href={`/${type}/${item.actress_id}`}
      className="group flex flex-col items-center rounded-xl p-2.5 ring-1 ring-white/10 transition hover:bg-white/5 hover:ring-site-primary/40 sm:p-3"
    >
      <div className="relative h-14 w-11 shrink-0 overflow-hidden rounded-lg ring-1 ring-white/15 transition group-hover:ring-site-primary/30">
        <Image
          src={resolveActressImageUrl(item.image_url, item.actress_id)}
          alt={item.name}
          fill
          className="object-cover object-top"
          sizes="44px"
          priority={highPriority}
          fetchPriority={highPriority ? "high" : "auto"}
          decoding={highPriority ? "sync" : "async"}
          unoptimized
        />
      </div>

      <h3 className="mt-2 line-clamp-2 w-full text-center text-xs font-semibold text-neutral-100 group-hover:text-site-accent sm:text-sm">
        {item.name}
      </h3>
      {item.name_kana && (
        <p className="mt-0.5 line-clamp-1 w-full text-center text-[10px] text-neutral-500 sm:text-[11px]">
          {item.name_kana}
        </p>
      )}
      {!item.name_kana && item.name_en && (
        <p className="mt-0.5 line-clamp-1 w-full text-center text-[10px] text-neutral-500 sm:text-[11px]">
          {item.name_en}
        </p>
      )}
    </Link>
  );
}
