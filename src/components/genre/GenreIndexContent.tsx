import Link from "next/link";

import BreadcrumbJsonLd from "@/components/common/BreadcrumbJsonLd";
import GenreGrid from "@/components/genre/_components/GenreGrid";
import GenreHero from "@/components/genre/_components/GenreHero";
import GenreJsonLd from "@/components/genre/_components/GenreJsonLd";
import GenreSiteAttentionSection from "@/components/genre/_components/GenreSiteAttentionSection";
import GenreTrendingSection from "@/components/genre/_components/GenreTrendingSection";
import { fetchGenrePageData } from "@/lib/fetchGenreTop";
import { getGenreItemLayout } from "@/lib/genre/genreItemLayout";
import { requireFloorAllowed } from "@/lib/requireFloorAllowed";
import type { GenreListingGridType } from "@/lib/seo/genreListingMetadata";
import { typeMapping } from "@/lib/typeMapping";

interface Props {
  gridType: GenreListingGridType;
}

export default async function GenreIndexContent({ gridType }: Props) {
  requireFloorAllowed(gridType);
  const config = typeMapping[gridType];
  const pageData = await fetchGenrePageData(gridType);
  const itemLayout = getGenreItemLayout(config.floor);

  const breadcrumbs = [
    { label: config.label.ja, href: config.href },
    { label: "ジャンル一覧", href: `${config.href}/genre` },
  ];

  return (
    <>
      <BreadcrumbJsonLd items={breadcrumbs} id="breadcrumb-schema" />

      <GenreHero
        categoryLabel={config.label.ja}
        week={pageData.week}
        source={pageData.source}
      />

      {pageData.week && (
        <p className="mb-4 text-sm">
          <Link href={`${config.href}/genre/weekly`} className="text-sky-400 hover:underline">
            週次ジャンルアーカイブを見る →
          </Link>
        </p>
      )}

      {pageData.trending && pageData.trending.length > 0 && (
        <GenreTrendingSection floor={config.floor} trending={pageData.trending} />
      )}

      {pageData.siteAttention && pageData.siteAttention.genres.length > 0 && (
        <GenreSiteAttentionSection
          floor={config.floor}
          days={pageData.siteAttention.days}
          genres={pageData.siteAttention.genres}
          itemLayout={itemLayout}
        />
      )}

      <details className="max-w-5xl px-4 py-4 text-sm text-neutral-300">
        <summary className="cursor-pointer text-neutral-400">このページについて</summary>
        <section className="max-w-5xl px-4 py-6 text-sm leading-relaxed text-neutral-300">
          <p>
            本ページでは、{config.label.ja}を<strong>ジャンル別</strong>に一覧で紹介しています。
            人気ジャンルはFANZA週間ランキングの入賞作品をもとに毎週自動で算出しています。
          </p>
          <p className="mt-2">
            「当サイトで注目のジャンル」は直近7日間の閲覧数から算出。
            週間ランキングと合わせて、今見られているジャンルを把握できます。
          </p>
        </section>
      </details>

      <GenreJsonLd floor={config.floor} genres={pageData.genres} />
      <GenreGrid
        category={config.floor}
        genres={pageData.genres}
        itemLayout={itemLayout}
      />
    </>
  );
}
