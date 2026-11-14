import { getBrandPlaceholderPath } from "@/lib/brandImages";
import Image from "next/image";
import Link from "next/link";
import type { ActressPickupItem } from "@/lib/actress/enrichActressesWithLatestWorks";
import { resolveActressImageUrl } from "@/lib/actress/resolveActressImageUrl";

const FALLBACK = getBrandPlaceholderPath();

type Props = {
  actress: ActressPickupItem;
  className?: string;
};

export default function ActressPickupCard({
  actress,
  className = "",
}: Props) {
  const faceUrl = resolveActressImageUrl(actress.image_url, actress.actress_id);
  const work = actress.latestWork;
  const workImg =
    work?.image_large_url || work?.image_small_url || FALLBACK;
  const workHref = work
    ? `/${work.floor}/${work.content_id}`
    : `/actress/${actress.actress_id}`;

  const faceHeader = (
    <>
      <div className="relative h-11 w-9 shrink-0 overflow-hidden rounded-md ring-1 ring-white/15">
        <Image
          src={faceUrl}
          alt={actress.name}
          fill
          unoptimized
          sizes="36px"
          className="object-cover object-top"
        />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-xs font-bold text-neutral-100">{actress.name}</p>
        {actress.name_kana && (
          <p className="truncate text-[10px] text-neutral-500">{actress.name_kana}</p>
        )}
      </div>
    </>
  );

  return (
    <div
      className={`flex w-36 shrink-0 snap-start flex-col rounded-xl ring-1 ring-white/10 bg-neutral-900/80 transition hover:ring-site-primary/40 sm:w-40 ${className}`}
    >
      <Link
        href={`/actress/${actress.actress_id}`}
        className="flex items-center gap-2 border-b border-white/10 px-2.5 py-2"
      >
        {faceHeader}
      </Link>

      <Link href={workHref} className="group flex flex-1 flex-col p-2">
        <div className="relative mb-1.5 aspect-[3/4] w-full overflow-hidden rounded-lg bg-neutral-950">
          <Image
            src={workImg}
            alt={work?.title ?? `${actress.name}の最新作`}
            fill
            unoptimized
            sizes="(max-width: 640px) 144px, 160px"
            className="object-cover transition duration-300 group-hover:scale-105"
          />
          {work && (
            <span className="absolute left-1 top-1 rounded bg-site-primary/90 px-1.5 py-0.5 text-[9px] font-bold text-white">
              最新作
            </span>
          )}
        </div>
        <p className="line-clamp-2 min-h-[2rem] text-[11px] leading-snug text-neutral-300 group-hover:text-site-accent">
          {work?.title ?? "出演作品を見る"}
        </p>
      </Link>
    </div>
  );
}
