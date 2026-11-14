import type { Metadata } from "next";
import { generatePageMeta } from "@/lib/metadata";
import {
  buildRankingHubChampionsJsonLd,
  fetchRankingHubPageData,
} from "@/lib/ranking/fetchRankingHubData";
import RankingHubContent from "@/components/ranking/RankingHubContent";
import { getSiteUrl } from "@/lib/siteUrl";
import {
  getRankingGenreLabel,
  getSitePrimaryFloorLabel,
} from "@/lib/ranking/siteRankingScope";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const genreLabel = getRankingGenreLabel();
  const floorLabel = getSitePrimaryFloorLabel();
  const focus = genreLabel || floorLabel;
  return generatePageMeta({
    pageTitle: genreLabel
      ? `${genreLabel}ランキング｜週間・アクセス・いいね`
      : "ランキング一覧｜週間人気・アクセス・いいね",
    path: "/ranking",
    description: genreLabel
      ? `${genreLabel}ジャンルの作品ランキング（週間・アクセス・いいね）を掲載。ジャンル内順位で今週の注目作を比較できます。`
      : `${focus}を中心に、週間人気・アクセス数・いいね数のランキングを掲載。今週の注目作を比較できます。`,
  }).metadata;
}

export default async function RankingHubPage() {
  const hubData = await fetchRankingHubPageData();
  const siteUrl = getSiteUrl();
  const championsJsonLd = buildRankingHubChampionsJsonLd(hubData.champions, siteUrl);

  return (
    <>
      <RankingHubContent
        champions={hubData.champions}
        floorStats={hubData.floorStats}
        highlights={hubData.highlights}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(championsJsonLd),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              {
                "@type": "ListItem",
                position: 1,
                name: "ランキング",
                item: `${siteUrl}/ranking`,
              },
            ],
          }),
        }}
      />
    </>
  );
}
