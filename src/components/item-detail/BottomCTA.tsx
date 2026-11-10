"use client";

import type { DMMItem } from "@/types/dmm";
import CTASection from "./CTASection";

type Props = {
  item: DMMItem;
  onFreeSample: () => void;
};

export default function BottomCTA({ item, onFreeSample }: Props) {
  return <CTASection item={item} variant="bottom" onFreeSample={onFreeSample} />;
}
