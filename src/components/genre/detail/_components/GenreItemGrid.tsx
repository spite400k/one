import { getBrandPlaceholderPath } from "@/lib/brandImages";
import Link from "next/link";
import Image from "next/image";
import type { GenreItem } from "@/types/mstGenreSort";

type ItemGridProps = {
  items: GenreItem[] | null | undefined;
  type: string;
};

export default function GenreItemGrid({ items, type }: ItemGridProps) {
  const list = items ?? [];
  return (
    <ul className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {list.map((item, index) => (
        <li key={item.content_id}>
          <Link href={`/${type}/${item.content_id}`}>
            <Image
              src={item.image_large_url || item.image_small_url || getBrandPlaceholderPath()}
              alt={item.title}
              width={300}
              height={420}
              priority={index === 0}
              fetchPriority={index === 0 ? "high" : "auto"}
            />
            <p className="mt-1 text-sm line-clamp-2">{item.title}</p>
          </Link>
        </li>
      ))}
    </ul>
  );
}
