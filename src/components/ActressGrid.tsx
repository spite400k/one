import ItemCard from "./ActressCard";
import { MstActress } from "@/types/mstActress";

type ItemGridProps = {
  items: MstActress[];
  type: string;
};

export default function ActressGrid({ items, type }: ItemGridProps) {
  if (!items || items.length === 0) {
    return (
      <p className="py-8 text-center text-neutral-400">
        該当する女優が見つかりませんでした。
      </p>
    );
  }

  return (
    <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 sm:gap-3 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-8">
      {items.map((item, index) => (
        <ItemCard
          key={item.actress_id}
          item={item}
          type={type}
          highPriority={index === 0}
        />
      ))}
    </div>
  );
}
