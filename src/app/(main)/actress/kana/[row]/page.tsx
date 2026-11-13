import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Breadcrumb from "@/components/common/Breadcrumb";
import ActressGrid from "@/components/ActressGrid";
import ActressKanaNav from "@/components/actress/ActressKanaNav";
import {
  generateBreadcrumbJsonLd,
  generateCollectionActressJsonLd,
  generatePageMeta,
} from "@/lib/metadata";
import { fetchActressesByKana } from "@/lib/actress/fetchActresses";
import { filterLinkableActressIds } from "@/lib/actress/filterLinkableActressIds";
import {
  KANA_ROWS,
  buildKanaPageTitle,
  getKanaRowFromSlug,
  getKanaRowLabel,
} from "@/lib/actress/kana";
import { requireActressHub } from "@/lib/requireFloorAllowed";
import { getSiteConfig } from "@/lib/siteConfig";
import { actressHubRouteConfig } from "@/lib/siteRouteConfig";

const route = actressHubRouteConfig();
export const dynamic = route.dynamic;
export const revalidate = route.revalidate;

type Props = {
  params: Promise<{ row: string }>;
};

export function generateStaticParams() {
  if (!getSiteConfig().features.showActressHub) return [];
  return KANA_ROWS.map((row) => ({ row: row.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { row } = await params;
  const kanaRow = getKanaRowFromSlug(row);
  if (!kanaRow) return {};

  const actresses = await fetchActressesByKana(row);
  const pageTitle = buildKanaPageTitle(row);
  const { metadata } = generatePageMeta({
    pageTitle,
    path: `/actress/kana/${row}`,
    description: `女優・モデルの${kanaRow.label}行（${kanaRow.chars.slice(0, 5)}…）を一覧。プロフィール・出演作品ページへ進め、気になる女優の作品を効率よく探せます。`,
  });

  if (actresses.length === 0) {
    return {
      ...metadata,
      robots: { index: false, follow: false },
    };
  }

  return metadata;
}

export default async function ActressKanaPage({ params }: Props) {
  requireActressHub();
  const { row } = await params;
  const kanaRow = getKanaRowFromSlug(row);
  if (!kanaRow) notFound();

  const actresses = await fetchActressesByKana(row);
  // JSON-LD のみ index 可能な女優に限定（UI リンクは全員。薄いページは noindex）
  const indexableActressIds = await filterLinkableActressIds(
    actresses.map((a) => a.actress_id),
  );
  const indexableSet = new Set(indexableActressIds);
  const label = getKanaRowLabel(row);

  const breadcrumbs = [
    { label: "ホーム", href: "/" },
    { label: "女優一覧", href: "/actress" },
    { label: `${label}行`, href: `/actress/kana/${row}` },
  ];

  const jsonLd = generateCollectionActressJsonLd(
    `女優一覧（${label}行）`,
    `/actress/kana/${row}`,
    actresses.filter((a) => indexableSet.has(Number(a.actress_id))),
  );
  const breadcrumbJsonLd = generateBreadcrumbJsonLd(breadcrumbs);

  return (
    <>
      <div className="mx-auto max-w-7xl px-4">
        <Breadcrumb items={breadcrumbs} />

        <header className="mb-6">
          <h1 className="text-2xl font-bold text-neutral-100 sm:text-3xl">
            女優一覧（{label}行）
          </h1>
          <p className="mt-2 text-sm text-neutral-400">
            {label}行の女優・モデルを一覧しています（{actresses.length}名）。
            他の行は
            <Link href="/actress" className="text-site-accent underline hover:text-site-accent">
              女優一覧トップ
            </Link>
            からも探せます。
          </p>
        </header>

        <ActressKanaNav />

        <ActressGrid items={actresses} type="actress" />
      </div>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
    </>
  );
}
