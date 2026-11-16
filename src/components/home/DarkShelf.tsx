import { getBrandPlaceholderPath } from "@/lib/brandImages";
import Image from "next/image";
import Link from "next/link";
import type { ShowcaseItem } from "./showcase";

type Props = {
  title: string;
  emoji?: string;
  moreHref: string;
  items: ShowcaseItem[];
};

/** ダークテーマの汎用横スクロール棚（新着など） */
export default function DarkShelf({ title, emoji, moreHref, items }: Props) {
  if (items.length === 0) return null;

  return (
    <section aria-label={title}>
      <div className="mb-3 flex items-baseline justify-between">
        <h2 className="text-base font-bold md:text-lg">
          {emoji && <span className="mr-1.5">{emoji}</span>}
          {title}
        </h2>
        <Link
          href={moreHref}
          className="shrink-0 py-1 text-xs font-medium text-site-accent underline underline-offset-4 md:text-sm"
        >
          もっと見る →
        </Link>
      </div>

      <div className="overflow-x-auto no-scrollbar overscroll-x-contain scroll-px-4 snap-x">
        <div className="flex gap-3">
          {items.map((item) => (
            <Link
              key={item.content_id}
              href={item.href}
              className="w-32 shrink-0 snap-start transition active:scale-[0.97]"
            >
              <div className="relative overflow-hidden rounded-lg ring-1 ring-site-border">
                <Image
                  src={item.image ?? getBrandPlaceholderPath()}
                  alt={item.title}
                  width={200}
                  height={280}
                  unoptimized
                  sizes="128px"
                  className="h-36 w-full object-cover"
                />
                {item.isNew && (
                  <span className="absolute left-1 top-1 rounded bg-site-primary px-1.5 py-0.5 text-[10px] font-bold text-white">
                    NEW
                  </span>
                )}
              </div>
              <p className="mt-1.5 line-clamp-2 text-xs leading-snug text-site-muted">
                {item.title}
              </p>
              {item.price != null && (
                <p className="mt-0.5 text-[11px] font-bold text-site-accent">
                  ¥{item.price.toLocaleString()}
                </p>
              )}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
