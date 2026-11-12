// ✅ /src/app/(main)/actress/page.tsx
import type { Metadata } from "next";
import Link from "next/link";
import ActressClient from "./ActressClient";
import Breadcrumb from "@/components/common/Breadcrumb";
import ListingPageHero from "@/components/common/ListingPageHero";
import ActressMagazineHero from "@/components/actress/ActressMagazineHero";
import ActressShelf from "@/components/actress/ActressShelf";
import ActressRankingList from "@/components/actress/ActressRankingList";
import {
  generateBreadcrumbJsonLd,
  generateCollectionActressJsonLd,
} from "@/lib/metadata";
import { buildFloorListingPageMeta } from "@/lib/seo/floorListingMeta";
import {
  fetchActressesPage,
  fetchFeaturedActress,
  fetchNewActresses,
  fetchPickupActresses,
} from "@/lib/actress/fetchActresses";
import { enrichActressesWithLatestWorks } from "@/lib/actress/enrichActressesWithLatestWorks";
import { fetchActressAccessRanking } from "@/lib/actress/fetchActressRanking";
import { filterLinkableActressIds } from "@/lib/actress/filterLinkableActressIds";
import { requireActressHub } from "@/lib/requireFloorAllowed";
import { actressHubRouteConfig } from "@/lib/siteRouteConfig";

const route = actressHubRouteConfig();
export const dynamic = route.dynamic;
export const revalidate = route.revalidate;

const pageMeta = buildFloorListingPageMeta("actress");

export const metadata: Metadata = pageMeta.metadata;

export default async function ActressPage() {
  requireActressHub();
  const [{ items: actresses }, featured, pickup, newest, ranking] = await Promise.all([
    fetchActressesPage({ page: 1, hits: 30 }),
    fetchFeaturedActress(),
    fetchPickupActresses(12),
    fetchNewActresses(12),
    fetchActressAccessRanking(7, 8),
  ]);

  // JSON-LD のみ index 可能な女優に限定（UI リンクは全員。薄いページは noindex）
  const indexableActressIds = await filterLinkableActressIds(
    actresses.map((a) => a.actress_id),
  );
  const indexableSet = new Set(indexableActressIds);

  const breadcrumbs = [
    { label: "ホーム", href: "/" },
    { label: "女優一覧", href: "/actress" },
  ];

  const jsonLd = generateCollectionActressJsonLd(
    "女優一覧",
    "/actress",
    actresses.filter((a) => indexableSet.has(Number(a.actress_id))),
  );
  const breadcrumbJsonLd = generateBreadcrumbJsonLd(breadcrumbs);

  const shelfPickup = pickup.filter((a) => a.actress_id !== featured?.actress_id);
  const shelfNewest = newest.filter(
    (a) =>
      a.actress_id !== featured?.actress_id &&
      !shelfPickup.some((p) => p.actress_id === a.actress_id),
  );

  const [featuredEnriched, shelfPickupEnriched, shelfNewestEnriched] =
    await Promise.all([
      featured ? enrichActressesWithLatestWorks([featured]).then((r) => r[0] ?? null) : null,
      enrichActressesWithLatestWorks(shelfPickup),
      enrichActressesWithLatestWorks(shelfNewest),
    ]);

  return (
    <>
      <Breadcrumb items={breadcrumbs} />

      <div className="mx-auto min-w-0 max-w-7xl px-4">
        <ListingPageHero
          h1={pageMeta.h1Text}
          detailsSummary="女優一覧ページについて"
          intro={
            <>
              <p className="mb-3 sm:text-base">
                <strong className="font-semibold">女優・モデル</strong>
                を名前順・50音別で一覧しています。各女優のプロフィールページでは、身長・スリーサイズ・出身地に加え、出演作品の一覧や特徴解説をまとめて確認できます。
              </p>
              <p className="mb-3 sm:text-base">
                気になる女優を選び、人気作や新着作を比較したうえで、FANZA公式の無料サンプル動画や購入ページへ進めます。動画作品の探索は
                <Link href="/videoa" className="text-site-accent underline hover:text-site-accent">
                  動画(AV)一覧
                </Link>
                、週間の人気作は
                <Link href="/ranking/videoa/weekly" className="text-site-accent underline hover:text-site-accent">
                  週間ランキング
                </Link>
                、女優の人気傾向は
                <Link href="/ranking/actress/access" className="text-site-accent underline hover:text-site-accent">
                  女優ランキング
                </Link>
                からも辿れます。
              </p>
            </>
          }
        />

        {featuredEnriched && <ActressMagazineHero actress={featuredEnriched} />}

        <section className="mb-8 min-w-0" aria-label="女優アクセスランキング">
          <h2 className="mb-3 text-base font-bold md:text-lg">
            <span className="mr-1.5">👑</span>
            女優アクセスランキング
          </h2>
          <ActressRankingList
            items={ranking}
            compact
            moreHref="/ranking/actress/access"
          />
        </section>

        <ActressShelf
          title="注目の女優"
          emoji="🔥"
          actresses={shelfPickupEnriched}
        />
        <ActressShelf
          title="新着登録"
          emoji="🆕"
          actresses={shelfNewestEnriched}
        />
      </div>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <ActressClient initialActress={actresses} />
    </>
  );
}
