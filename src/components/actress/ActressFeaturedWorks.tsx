import Image from "next/image";
import Link from "next/link";
import type { ActressWork } from "@/lib/actress/fetchActressWorks";
import { resolveDmmImageUrl } from "@/lib/dmm/resolveDmmImageUrl";
import { productDiscoveryRel } from "@/lib/seo/indexingPolicy";

type Props = {
  works: ActressWork[];
  actressName: string;
};

function WorkImage({
  work,
  priority = false,
  className = "",
}: {
  work: ActressWork;
  priority?: boolean;
  className?: string;
}) {
  const src = resolveDmmImageUrl(work.image_large_url, work.image_small_url);

  return (
    <Image
      src={src}
      alt={work.title}
      fill
      unoptimized
      referrerPolicy="no-referrer"
      priority={priority}
      sizes="(max-width: 768px) 100vw, 50vw"
      className={`object-cover ${className}`}
    />
  );
}

export default function ActressFeaturedWorks({ works, actressName }: Props) {
  if (works.length === 0) return null;

  const [hero, ...rest] = works;

  return (
    <section className="mb-10 space-y-4">
      <div>
        <h2 className="text-2xl font-bold text-neutral-100 md:text-3xl">
          代表作ピックアップ
        </h2>
        <p className="mt-1 text-sm text-neutral-400">
          {actressName}の注目作品をピックアップしました。
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3 md:grid-rows-2">
        <Link
          href={`/${hero.floor}/${hero.content_id}`}
          rel={productDiscoveryRel(hero)}
          className="group relative min-h-[280px] overflow-hidden rounded-2xl ring-1 ring-white/10 md:col-span-2 md:row-span-2 md:min-h-[420px]"
        >
          <WorkImage work={hero} priority className="transition duration-500 group-hover:scale-105" />
          <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/20 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-5">
            <span className="mb-2 inline-block rounded-full bg-site-primary px-2.5 py-0.5 text-[11px] font-bold text-white">
              おすすめ No.1
            </span>
            <p className="line-clamp-2 text-lg font-bold text-white md:text-2xl">
              {hero.title}
            </p>
            {hero.review_average != null && hero.review_average > 0 && (
              <p className="mt-1 text-sm text-amber-300">
                ⭐ {hero.review_average}
                {hero.review_count ? `（${hero.review_count}件）` : ""}
              </p>
            )}
          </div>
        </Link>

        {rest.map((work, index) => (
          <Link
            key={work.content_id}
            href={`/${work.floor}/${work.content_id}`}
            rel={productDiscoveryRel(work)}
            className="group relative min-h-[160px] overflow-hidden rounded-xl ring-1 ring-white/10 md:min-h-0"
          >
            <WorkImage work={work} className="transition duration-300 group-hover:scale-105" />
            <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/10 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-3">
              <span className="text-[10px] font-bold text-site-accent">
                おすすめ No.{index + 2}
              </span>
              <p className="line-clamp-2 text-sm font-semibold text-white">
                {work.title}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
