import { getBrandPlaceholderPath } from "@/lib/brandImages";
import Image from "next/image";
import Link from "next/link";
import type { ActressPickupItem } from "@/lib/actress/enrichActressesWithLatestWorks";
import { resolveActressImageUrl } from "@/lib/actress/resolveActressImageUrl";

const FALLBACK = getBrandPlaceholderPath();

type Props = {
  actress: ActressPickupItem;
};

export default function ActressMagazineHero({ actress }: Props) {
  const faceUrl = resolveActressImageUrl(actress.image_url, actress.actress_id);
  const work = actress.latestWork;
  const workImg =
    work?.image_large_url || work?.image_small_url || FALLBACK;

  return (
    <section className="relative mb-8 overflow-hidden rounded-2xl md:rounded-3xl">
      <div className="absolute inset-0 overflow-hidden" aria-hidden>
        <Image
          src={workImg}
          alt=""
          fill
          unoptimized
          sizes="100vw"
          className="scale-110 object-cover opacity-30 blur-2xl"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-neutral-950 via-neutral-950/85 to-neutral-950/60" />
      </div>

      <div className="relative z-10 flex flex-col gap-5 p-5 md:flex-row md:items-stretch md:gap-8 md:p-8">
        <div className="flex min-w-0 flex-1 flex-col justify-center">
          <span className="mb-3 inline-flex w-fit items-center gap-1 rounded-full bg-gradient-to-r from-site-primary to-site-primary-hover px-3 py-1 text-xs font-extrabold text-white shadow-lg shadow-site-primary/40">
            注目の女優
          </span>

          <div className="mb-3 flex items-center gap-3">
            <div className="relative h-14 w-11 shrink-0 overflow-hidden rounded-lg ring-2 ring-site-primary/30">
              <Image
                src={faceUrl}
                alt={actress.name}
                fill
                unoptimized
                sizes="44px"
                className="object-cover object-top"
                priority
              />
            </div>
            <div className="min-w-0">
              <h2 className="text-2xl font-bold text-neutral-50 md:text-3xl">
                <Link
                  href={`/actress/${actress.actress_id}`}
                  className="transition-colors hover:text-site-accent"
                >
                  {actress.name}
                </Link>
              </h2>
              {actress.name_kana && (
                <p className="text-sm text-neutral-400">{actress.name_kana}</p>
              )}
            </div>
          </div>

          {work ? (
            <div className="mb-4">
              <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-site-accent">
                最新作
              </p>
              <Link
                href={`/${work.floor}/${work.content_id}`}
                className="line-clamp-2 text-sm font-medium text-neutral-200 transition hover:text-site-accent md:text-base"
              >
                {work.title}
              </Link>
            </div>
          ) : (
            <p className="mb-4 text-sm text-neutral-400">
              プロフィール・出演作品・AI解説をまとめて確認できます。
            </p>
          )}

          <div className="flex flex-wrap gap-3">
            <Link
              href={`/actress/${actress.actress_id}`}
              className="rounded-lg bg-site-primary px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-site-primary/30 transition hover:bg-site-primary-hover"
            >
              プロフィールを見る
            </Link>
            {work ? (
              <Link
                href={`/${work.floor}/${work.content_id}`}
                className="rounded-lg border border-white/20 bg-white/5 px-4 py-2 text-sm font-semibold text-neutral-100 transition hover:bg-white/10"
              >
                最新作を見る
              </Link>
            ) : (
              <Link
                href={`/actress/${actress.actress_id}#works`}
                className="rounded-lg border border-white/20 bg-white/5 px-4 py-2 text-sm font-semibold text-neutral-100 transition hover:bg-white/10"
              >
                出演作品へ
              </Link>
            )}
          </div>
        </div>

        {work && (
          <Link
            href={`/${work.floor}/${work.content_id}`}
            className="group relative mx-auto w-40 shrink-0 overflow-hidden rounded-xl ring-1 ring-white/15 md:mx-0 md:w-48"
          >
            <div className="relative aspect-[3/4] w-full">
              <Image
                src={workImg}
                alt={work.title}
                fill
                unoptimized
                sizes="(max-width: 768px) 160px, 192px"
                className="object-cover transition duration-500 group-hover:scale-105"
                priority
              />
              <span className="absolute left-2 top-2 rounded-full bg-site-primary px-2 py-0.5 text-[10px] font-bold text-white">
                最新作
              </span>
            </div>
          </Link>
        )}
      </div>
    </section>
  );
}
