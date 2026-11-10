// src/components/ItemCarousel.tsx
"use client";
import React from "react";
import { DMMItem} from "@/types/dmm";
import ItemCard from "./ItemCard";
import { typeMapping } from "@/lib/typeMapping";

type ItemType = keyof typeof typeMapping;

interface ItemCarouselProps {
  title: string;
  items: DMMItem[];
  type: ItemType;
  /** 先頭カードのみ LCP 用に priority（トップ1本目など） */
  priorityFirstImage?: boolean;
}

export default function ItemCarousel({
  title,
  items,
  type,
  priorityFirstImage = false,
}: ItemCarouselProps) {
  const { href } = typeMapping[type] || { href: "/" };
  return (
    <section className="mb-6 md:mb-8">
      <div className="flex items-baseline justify-between md:justify-start mb-2 md:mb-4">
        <h2 className="text-lg md:text-xl font-bold">{title}</h2>
        {/* py-2 でタップ領域を確保 */}
        <a
          href={`${href}`}
          className="text-sky-400 text-sm md:text-base underline shrink-0 py-2 md:ml-3 md:py-0"
        >
          もっと読む
        </a>
      </div>
      {/* モバイルは画面端まで全幅表示＋scroll-snap で1枚ずつ気持ちよく止まる */}
      <div className="overflow-x-auto no-scrollbar overscroll-x-contain -mx-4 px-4 scroll-px-4 snap-x snap-mandatory md:mx-0 md:px-0 md:snap-none">
        <div className="flex space-x-3 md:space-x-4">
          {items.map((item, index) => (
            <div key={item.content_id} className="snap-start shrink-0">
              <ItemCard
                item={item}
                type={typeMapping[type]}
                highPriority={priorityFirstImage && index === 0}
              />
            </div>
          ))}
        </div>
      </div>

    </section>
  );
}
