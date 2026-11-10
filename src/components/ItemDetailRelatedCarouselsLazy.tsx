"use client";

import dynamic from "next/dynamic";
import type { DMMItem } from "@/types/dmm";

const ItemDetailRelatedCarousels = dynamic(
  () => import("./ItemDetailRelatedCarousels"),
  {
    loading: () => (
      <div
        className="min-h-[14rem] rounded-lg bg-muted/20 animate-pulse"
        aria-hidden
      />
    ),
    ssr: false,
  }
);

type Props = {
  item: DMMItem;
};

/** 関連カルーセルチャンクをメインから切り離す */
export default function ItemDetailRelatedCarouselsLazy({ item }: Props) {
  return <ItemDetailRelatedCarousels item={item} />;
}
