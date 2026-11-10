"use client";

import ItemCarousel from "@/components/itemCarousel";
import DeferredViewport from "@/components/util/DeferredViewport";
import type { DMMItem } from "@/types/dmm";

type Props = {
  videoa: DMMItem[];
  videoc: DMMItem[];
  comic: DMMItem[];
  digital_doujin: DMMItem[];
};

/**
 * トップ: 1本目は即表示（LCP）、2本目以降はビューポート付近でマウントして初期負荷を抑える
 */
export default function HomeItemCarousels({
  videoa,
  videoc,
  comic,
  digital_doujin,
}: Props) {
  return (
    <div className="space-y-6">
      <ItemCarousel
        title="動画(AV)"
        items={videoa}
        type="digital_videoa"
        priorityFirstImage
      />
      <DeferredViewport rootMargin="280px" minHeight="10rem">
        <ItemCarousel
          title="動画(素人)"
          items={videoc}
          type="digital_videoc"
        />
      </DeferredViewport>
      <DeferredViewport rootMargin="280px" minHeight="10rem">
        <ItemCarousel title="コミック" items={comic} type="ebook_comic" />
      </DeferredViewport>
      <DeferredViewport rootMargin="280px" minHeight="10rem">
        <ItemCarousel
          title="同人誌"
          items={digital_doujin}
          type="doujin_digital_doujin"
        />
      </DeferredViewport>
    </div>
  );
}
