import type { Metadata } from "next";
import { generatePageMeta, formatPortalListDocumentTitle } from "@/lib/metadata";
import { fetchNewArticles } from "@/lib/fetchNewArticles";
import { getSiteConfig } from "@/lib/siteConfig";
import { getSitePrimaryWeeklyHref } from "@/lib/ranking/siteRankingScope";
import { typeMapping } from "@/lib/typeMapping";
import ListingPageHero from "@/components/common/ListingPageHero";
import NewListClient from "./NewListClient";
import Link from "next/link";

const site = getSiteConfig();
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.fanzaportal.com";
const genreLabel = site.filters.defaultGenreNames.join("・") || typeMapping[site.dmm.gridType].label.ja;
const floorLabel = typeMapping[site.dmm.gridType].label.ja;

const newPageTitle = `${genreLabel}の新着作品・記事一覧`;

const pageMeta = generatePageMeta({
  pageTitle: newPageTitle,
  path: "/new",
  description: `${genreLabel}ジャンルの新着作品を投稿日別に一覧。${floorLabel}の最新タイトルから無料サンプルや詳細ページへ進めます。`,
});

export const metadata: Metadata = pageMeta.metadata;

const webPageJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  name: formatPortalListDocumentTitle(newPageTitle),
  description: pageMeta.metadata.description,
  url: `${siteUrl}/new`,
  inLanguage: "ja-JP",
  isPartOf: {
    "@type": "WebSite",
    name: site.brand.name,
    url: siteUrl,
  },
};

export const revalidate = 300;

export default async function NewPage() {
  const initialArticles = await fetchNewArticles({ limit: 5 }).catch((err) => {
    console.error("[NewPage] fetchNewArticles", err);
    return [];
  });
  const weeklyHref = getSitePrimaryWeeklyHref();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageJsonLd) }}
      />
      <ListingPageHero
        h1={pageMeta.h1Text}
        detailsSummary="新着ページについて"
        intro={
          <>
            <p className="mb-3 sm:text-base">
              ここでは、
              <strong className="font-semibold">{site.brand.name}</strong>
              に取り込まれた
              <strong className="font-semibold">{genreLabel}</strong>
              ジャンルの
              <strong className="font-semibold">新着作品情報</strong>
              を時系列で紹介しています。直近で追加されたタイトルを一覧し、気になる作品の詳細ページへ進めるようにしています。
            </p>
            <p className="mb-3 sm:text-base">
              画面左の投稿数カレンダーから期間を選ぶと、条件に合わせてリストを絞り込めます。各カードには作品タイトルや掲載日が表示され、詳細ではサンプル動画・サンプル画像、あらすじ、メーカーなどのメタ情報を読み比べたうえで、FANZA 公式サイトの無料サンプルや購入ページへ移動できます。
            </p>
            <p className="text-site-muted sm:text-base">
              価格・割引・視聴可否は公式の最新表示が正となります。セールやキャンペーンは
              <Link href="/campaigns" className="text-site-accent underline hover:text-site-accent">
                キャンペーン一覧
              </Link>
              、週次の人気傾向は
              <Link href={weeklyHref} className="text-site-accent underline hover:text-site-accent">
                週間ランキング
              </Link>
              もあわせてご利用ください。
            </p>
          </>
        }
      />
      <NewListClient initialArticles={initialArticles} />
    </>
  );
}
