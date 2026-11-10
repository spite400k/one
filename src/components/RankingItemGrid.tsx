// components/RankingItemGrid.tsx

import { WeeklyRankingItem } from "@/lib/ranking";

import { typeMapping } from "@/lib/typeMapping";
import RankingItemCard from "./RankingItemCard";

type ItemType = keyof typeof typeMapping;

type Props = {
  items: WeeklyRankingItem[];
  type: ItemType;
};

export default function RankingItemGrid({ items, type }: Props) {
  if (!items || items.length === 0) {
    // App Router ではクライアント内の <meta name="robots"> は効かない。
    return <p>現在このランキングには作品がありません。</p>;
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
      {items.map((item) => (
        <RankingItemCard
          key={item.content_id}
          item={item}
          type={type}
        />
      ))}
    </div>
  );
}