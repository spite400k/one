import Image from "next/image";
import Link from "next/link";
import type { ActressWork } from "@/lib/actress/fetchActressWorks";
import { resolveDmmImageUrl } from "@/lib/dmm/resolveDmmImageUrl";
import { productDiscoveryRel } from "@/lib/seo/indexingPolicy";

type Props = {
  works: ActressWork[];
  actressName: string;
};

export default function ActressWorksGrid({ works, actressName }: Props) {
  if (works.length === 0) {
    return (
      <p className="text-neutral-400">
        {actressName}の出演作品は現在データベースに登録されていません。
      </p>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
      {works.map((work) => (
        <Link
          href={`/${work.floor}/${work.content_id}`}
          key={work.id}
          rel={productDiscoveryRel(work)}
          className="group"
        >
          <div className="overflow-hidden rounded-xl bg-neutral-900 ring-1 ring-white/10 transition hover:ring-site-primary/30">
            <div className="relative aspect-[3/4] w-full overflow-hidden">
              <Image
                src={resolveDmmImageUrl(work.image_small_url, work.image_large_url)}
                alt={work.title}
                fill
                unoptimized
                referrerPolicy="no-referrer"
                className="object-cover transition duration-300 group-hover:scale-105"
                sizes="(max-width: 640px) 45vw, (max-width: 1024px) 30vw, 180px"
              />
            </div>
            <p className="line-clamp-2 px-2 py-2 text-center text-xs text-neutral-200 transition group-hover:text-site-accent sm:text-sm">
              {work.title}
            </p>
          </div>
        </Link>
      ))}
    </div>
  );
}
