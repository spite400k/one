import { getBrandPlaceholderPath } from "@/lib/brandImages";
import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { Rocket, Sparkles } from "lucide-react";
import type { WeeklyRankingItem } from "@/lib/ranking";
import type { GridType } from "@/lib/typeMapping";
import { typeMapping } from "@/lib/typeMapping";
import {
  pickNewEntryItems,
  pickRisingItems,
} from "@/lib/ranking/weeklyRankingHighlights";

const PLACEHOLDER = getBrandPlaceholderPath();
const MAX_ITEMS = 8;

function HighlightCard({
  item,
  gridType,
  badge,
}: {
  item: WeeklyRankingItem;
  gridType: GridType;
  badge: ReactNode;
}) {
  const href = `${typeMapping[gridType].href}/${item.content_id}`;
  const src = item.image_large_url || item.image_small_url || PLACEHOLDER;

  return (
    <Link
      href={href}
      className="group flex w-[10.5rem] shrink-0 snap-start flex-col overflow-hidden rounded-xl border border-white/10 bg-neutral-900/80 transition hover:-translate-y-0.5 hover:border-site-primary/30 hover:shadow-lg hover:shadow-black/40 sm:w-[11.5rem]"
    >
      <div className="relative aspect-[2/3] w-full overflow-hidden bg-neutral-800">
        <Image
          src={src}
          alt={item.title}
          fill
          className="object-cover transition duration-300 group-hover:scale-[1.03]"
          sizes="184px"
        />
        <div className="absolute inset-0 bg-linear-to-t from-black/60 via-transparent to-transparent" />
        <span className="absolute left-2 top-2 rounded-lg bg-neutral-950/80 px-2 py-0.5 text-xs font-bold tabular-nums text-neutral-100 ring-1 ring-white/20">
          {item.rank}位
        </span>
        <div className="absolute right-2 top-2">{badge}</div>
      </div>
      <div className="flex flex-1 flex-col p-2.5">
        <p className="line-clamp-2 text-xs font-semibold leading-snug text-neutral-100 group-hover:text-site-accent">
          {item.title}
        </p>
      </div>
    </Link>
  );
}

function HighlightRow({
  id,
  title,
  description,
  icon,
  ringClass,
  items,
  gridType,
  renderBadge,
}: {
  id: string;
  title: string;
  description: string;
  icon: ReactNode;
  ringClass: string;
  items: WeeklyRankingItem[];
  gridType: GridType;
  renderBadge: (item: WeeklyRankingItem) => ReactNode;
}) {
  if (!items.length) return null;

  return (
    <section
      aria-labelledby={id}
      className={`rounded-2xl border border-white/10 p-4 sm:p-5 ${ringClass}`}
    >
      <div className="mb-3 flex items-start gap-2">
        <span className="mt-0.5 text-site-accent">{icon}</span>
        <div>
          <h2 id={id} className="text-base font-bold text-neutral-100 sm:text-lg">
            {title}
          </h2>
          <p className="mt-0.5 text-xs text-neutral-400 sm:text-sm">{description}</p>
        </div>
      </div>
      <div className="overflow-x-auto no-scrollbar overscroll-x-contain scroll-px-4 snap-x">
        <div className="flex gap-3 pb-1">
          {items.slice(0, MAX_ITEMS).map((item) => (
            <HighlightCard
              key={item.content_id}
              item={item}
              gridType={gridType}
              badge={renderBadge(item)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

type Props = {
  items: WeeklyRankingItem[];
  gridType: GridType;
};

export default function WeeklyRankingHighlightsSection({ items, gridType }: Props) {
  const rising = pickRisingItems(items);
  const newcomers = pickNewEntryItems(items);

  if (!rising.length && !newcomers.length) return null;

  return (
    <div className="space-y-5">
      <HighlightRow
        id="weekly-rising-heading"
        title="今週の急上昇"
        description="先週比で大きく順位を上げた作品（4位以下）。TOP3以外の注目株です。"
        icon={<Rocket size={18} aria-hidden />}
        ringClass="bg-emerald-950/20 ring-1 ring-emerald-500/20"
        items={rising}
        gridType={gridType}
        renderBadge={(item) => (
          <span className="rounded-full bg-emerald-500/90 px-2 py-0.5 text-[10px] font-bold text-white">
            ▲{item.rank_diff}
          </span>
        )}
      />

      <HighlightRow
        id="weekly-new-heading"
        title="今週の初登場"
        description="今週チャートに初めて入った作品（4位以下）。新顔の注目作をチェック。"
        icon={<Sparkles size={18} aria-hidden />}
        ringClass="bg-site-primary/20 ring-1 ring-site-primary/20"
        items={newcomers}
        gridType={gridType}
        renderBadge={() => (
          <span className="rounded-full bg-site-primary px-2 py-0.5 text-[10px] font-bold uppercase text-white">
            NEW
          </span>
        )}
      />
    </div>
  );
}
