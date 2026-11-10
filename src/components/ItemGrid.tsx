import { DMMItem } from "@/types/dmm";
import ItemCard from "./ItemCard";
import { typeMapping } from "@/lib/typeMapping";

type ItemType = keyof typeof typeMapping;
type ItemGridProps = {
  items: DMMItem[];
  type: ItemType;
};

export default function ItemGrid({ items, type}: ItemGridProps) {

  if (!items || items.length === 0) {
    // App Router ではクライアント内の <meta name="robots"> は効かない。
    // noindex は各 page の generateMetadata / productRobots で付与する。
    return <p>現在このカテゴリには作品がありません。</p>;
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6  gap-4">
      {items.map((item, index) => (
        <ItemCard
          key={item.content_id}
          item={item}
          type={typeMapping[type]}
          highPriority={index === 0}
        />
      ))}
    </div>
  );
}
