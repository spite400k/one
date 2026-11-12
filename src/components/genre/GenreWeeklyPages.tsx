import Link from "next/link";
import { notFound } from "next/navigation";

import BreadcrumbJsonLd from "@/components/common/BreadcrumbJsonLd";
import GenreGrid from "@/components/genre/_components/GenreGrid";
import GenreHero from "@/components/genre/_components/GenreHero";
import GenreJsonLd from "@/components/genre/_components/GenreJsonLd";
import GenreSiteAttentionSection from "@/components/genre/_components/GenreSiteAttentionSection";
import GenreTrendingSection from "@/components/genre/_components/GenreTrendingSection";
import { fetchGenrePageData, fetchGenreTopByDate, fetchGenreWeekList } from "@/lib/fetchGenreTop";
import { getGenreItemLayout } from "@/lib/genre/genreItemLayout";
import { formatGenreWeekLabel } from "@/lib/genre/weeklyGenreRanking";
import { requireFloorAllowed } from "@/lib/requireFloorAllowed";
import type { GenreListingGridType } from "@/lib/seo/genreListingMetadata";
import { typeMapping } from "@/lib/typeMapping";

interface Props {
  gridType: GenreListingGridType;
}

export default async function GenreWeeklyIndexPage({ gridType }: Props) {
  requireFloorAllowed(gridType);
  const cfg = typeMapping[gridType];
  const pageData = await fetchGenrePageData(gridType);
  const recentWeeks = await fetchGenreWeekList(cfg.service, cfg.floor, 12);
  const itemLayout = getGenreItemLayout(cfg.floor);

  const breadcrumbs = [
    { label: "トップ", href: "/" },
    { label: cfg.label.ja, href: cfg.href },
    { label: "ジャンル一覧", href: `${cfg.href}/genre` },
    { label: "週次ジャンルランキング" },
  ];

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <BreadcrumbJsonLd items={breadcrumbs} id="breadcrumb-schema" />
      <GenreHero
        categoryLabel={cfg.label.ja}
        week={pageData.week}
        source={pageData.source}
      />

      {pageData.trending && pageData.trending.length > 0 && (
        <GenreTrendingSection floor={cfg.floor} trending={pageData.trending} />
      )}

      {pageData.siteAttention && pageData.siteAttention.genres.length > 0 && (
        <GenreSiteAttentionSection
          floor={cfg.floor}
          days={pageData.siteAttention.days}
          genres={pageData.siteAttention.genres}
          itemLayout={itemLayout}
        />
      )}

      {pageData.week && (
        <section className="elev-1 mb-8 p-5">
          <h2 className="text-lg font-bold text-neutral-100">最新週の人気ジャンル</h2>
          <p className="mt-1 text-sm text-neutral-400">
            {formatGenreWeekLabel(pageData.week.year, pageData.week.week)} のランキング
          </p>
          <div className="mt-4">
            <Link
              href={`${cfg.href}/genre/weekly/${pageData.week.year}-w${String(pageData.week.week).padStart(2, "0")}`}
              className="text-site-accent hover:underline"
            >
              最新週のアーカイブを見る →
            </Link>
          </div>
        </section>
      )}

      <section className="elev-1 p-5">
        <h2 className="text-lg font-bold text-neutral-100">過去の週次ジャンルランキング</h2>
        <ul className="mt-4 space-y-2">
          {recentWeeks.map((weekDate) => (
            <li key={weekDate}>
              <Link
                href={`${cfg.href}/genre/weekly/${weekDate}`}
                className="text-sky-400 hover:underline"
              >
                {weekDate.replace("-w", "年第")}週の人気ジャンル
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <div className="mt-8">
        <Link href={`${cfg.href}/genre`} className="text-neutral-400 hover:underline">
          ← ジャンル一覧へ戻る
        </Link>
      </div>
    </main>
  );
}

interface ArchiveProps {
  gridType: GenreListingGridType;
  date: string;
}

export async function GenreWeeklyArchivePage({ gridType, date }: ArchiveProps) {
  requireFloorAllowed(gridType);
  const cfg = typeMapping[gridType];
  const itemLayout = getGenreItemLayout(cfg.floor);
  const match = date.match(/^(\d{4})-w(\d{1,2})$/);
  if (!match) notFound();

  const year = match[1];
  const week = match[2];
  const genreTop = await fetchGenreTopByDate(gridType, year, week);
  if (!genreTop) notFound();

  const weekLabel = formatGenreWeekLabel(Number(year), Number(week));
  const breadcrumbs = [
    { label: "トップ", href: "/" },
    { label: cfg.label.ja, href: cfg.href },
    { label: "ジャンル一覧", href: `${cfg.href}/genre` },
    { label: "週次ジャンルランキング", href: `${cfg.href}/genre/weekly` },
    { label: weekLabel },
  ];

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <BreadcrumbJsonLd items={breadcrumbs} id="breadcrumb-schema" />
      <GenreHero
        categoryLabel={cfg.label.ja}
        week={genreTop.week}
        source={genreTop.source}
      />

      <div className="mb-6 flex justify-between text-sm">
        {genreTop.prevDate ? (
          <Link
            href={`${cfg.href}/genre/weekly/${genreTop.prevDate}`}
            className="text-sky-400 hover:underline"
          >
            ← 前週
          </Link>
        ) : (
          <span />
        )}
        {genreTop.nextDate && (
          <Link
            href={`${cfg.href}/genre/weekly/${genreTop.nextDate}`}
            className="text-sky-400 hover:underline"
          >
            次週 →
          </Link>
        )}
      </div>

      {genreTop.trending && genreTop.trending.length > 0 && (
        <GenreTrendingSection floor={cfg.floor} trending={genreTop.trending} />
      )}

      <GenreJsonLd floor={cfg.floor} genres={genreTop.genres} />
      <GenreGrid
        category={cfg.floor}
        genres={genreTop.genres}
        itemLayout={itemLayout}
      />

      <div className="mt-10 flex flex-wrap gap-4 text-sm">
        <Link href={`${cfg.href}/genre/weekly`} className="text-neutral-400 hover:underline">
          ← 週次ジャンル一覧へ
        </Link>
        <Link href={`${cfg.href}/genre`} className="text-neutral-400 hover:underline">
          ジャンルTOPへ
        </Link>
      </div>
    </main>
  );
}
