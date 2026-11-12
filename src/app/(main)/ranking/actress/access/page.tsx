import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumb from "@/components/common/Breadcrumb";
import ActressRankingList from "@/components/actress/ActressRankingList";
import { generateBreadcrumbJsonLd, generatePageMeta } from "@/lib/metadata";
import { fetchActressAccessRanking } from "@/lib/actress/fetchActressRanking";
import { filterLinkableActressIds } from "@/lib/actress/filterLinkableActressIds";
import { requireActressHub } from "@/lib/requireFloorAllowed";
import { actressHubRouteConfig } from "@/lib/siteRouteConfig";
import { getSiteUrl } from "@/lib/siteUrl";

const route = actressHubRouteConfig();
export const dynamic = route.dynamic;
export const revalidate = route.revalidate;

const DAYS = 7;
const LIMIT = 30;

const pageMeta = generatePageMeta({
  pageTitle: `女優アクセスランキング｜${DAYS}日間`,
  path: "/ranking/actress/access",
  description: `直近${DAYS}日間の人気作品アクセス数を女優ごとに集計したランキング。話題の女優・注目作をプロフィールページからたどれます。`,
});

export const metadata: Metadata = pageMeta.metadata;

export default async function ActressAccessRankingPage() {
  requireActressHub();
  const ranking = await fetchActressAccessRanking(DAYS, LIMIT);
  // JSON-LD のみ index 可能な女優に限定（UI リンクは全員。薄いページは noindex）
  const indexableActressIds = await filterLinkableActressIds(
    ranking.map((r) => r.actress_id),
  );
  const indexableSet = new Set(indexableActressIds);

  const breadcrumbs = [
    { label: "ホーム", href: "/" },
    { label: "女優一覧", href: "/actress" },
    { label: "女優ランキング", href: "/ranking/actress/access" },
  ];

  const breadcrumbJsonLd = generateBreadcrumbJsonLd(breadcrumbs);
  const siteUrl = getSiteUrl();

  const itemListJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `女優アクセスランキング（${DAYS}日間）`,
    itemListElement: ranking
      .filter((item) => indexableSet.has(item.actress_id))
      .slice(0, 10)
      .map((item, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: `${siteUrl}/actress/${item.actress_id}`,
        name: item.name,
      })),
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <Breadcrumb items={breadcrumbs} />

      <header className="mb-8">
        <h1 className="text-2xl font-bold text-neutral-100 sm:text-3xl">
          {pageMeta.h1Text}
        </h1>
        <p className="mt-2 text-sm text-neutral-400">
          人気作品へのアクセス数をもとに、注目女優をランキング形式で紹介しています。
          プロフィール・出演作品は各女優ページから確認できます。
        </p>
        <p className="mt-3 text-sm">
          <Link href="/actress" className="text-site-accent underline hover:text-site-accent">
            女優一覧へ
          </Link>
          <span className="mx-2 text-neutral-600">|</span>
          <Link href="/ranking/access" className="text-site-accent underline hover:text-site-accent">
            作品アクセスランキング
          </Link>
        </p>
      </header>

      <ActressRankingList items={ranking} days={DAYS} />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd) }}
      />
    </div>
  );
}
