// src/app/(main)/actress/[id]/page.tsx
import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import Breadcrumb from "@/components/common/Breadcrumb";
import ActressDetailHero from "@/components/actress/ActressDetailHero";
import ActressFeaturedWorks from "@/components/actress/ActressFeaturedWorks";
import ActressWorksGrid from "@/components/actress/ActressWorksGrid";
import ActressAiSections from "@/components/actress/ActressAiSections";
import ActressFaqSection from "@/components/actress/ActressFaqSection";
import { fetchActressDetail } from "@/lib/actress/fetchActressDetail";
import { fetchActressWorks } from "@/lib/actress/fetchActressWorks";
import {
  excludeFeaturedWorks,
  pickFeaturedWorks,
} from "@/lib/actress/pickFeaturedWorks";
import {
  buildActressFaq,
  generateActressFaqJsonLd,
} from "@/lib/actress/buildActressFaq";
import { buildActressProfileDocumentTitle } from "@/lib/seo/buildActressProfileDocumentTitle";
import { buildActressMetaDescription } from "@/lib/seo/buildActressMetaDescription";
import { resolveActressIndexable } from "@/lib/actress/resolveActressIndexable";
import { productRobots } from "@/lib/seo/indexingPolicy";
import { generateBreadcrumbJsonLd } from "@/lib/metadata";
import { getSiteUrl } from "@/lib/siteUrl";

type Props = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const actress = await fetchActressDetail(id);

  if (!actress) {
    notFound();
  }

  const works = await fetchActressWorks(id);
  const indexable = resolveActressIndexable(id, actress, works);
  const featuredWorks = pickFeaturedWorks(works, 2);
  const metaDescription = buildActressMetaDescription(actress, {
    workCount: works.length,
    featuredTitles: featuredWorks.map((work) => work.title),
  });
  const documentTitle = buildActressProfileDocumentTitle(actress.name, {
    workCount: works.length,
    topWorkTitle: featuredWorks[0]?.title,
  });
  const pageUrl = `${getSiteUrl()}/actress/${id}`;

  return {
    title: documentTitle,
    description: metaDescription,
    alternates: {
      canonical: pageUrl,
    },
    robots: productRobots(indexable),
    openGraph: {
      title: documentTitle,
      description: metaDescription,
      url: pageUrl,
      images: actress.imageURL?.large ? [actress.imageURL.large] : [],
    },
    twitter: {
      card: "summary_large_image",
      title: documentTitle,
      description: metaDescription,
      images: actress.imageURL?.large ? [actress.imageURL.large] : [],
    },
  };
}

export default async function ActressDetailPage({ params }: Props) {
  const { id } = await params;
  const actress = await fetchActressDetail(id);

  if (!actress) notFound();

  const works = await fetchActressWorks(id);
  const featuredWorks = pickFeaturedWorks(works, 3);
  const remainingWorks = excludeFeaturedWorks(works, featuredWorks);
  const faq = buildActressFaq(actress, works);
  const pageUrl = `${getSiteUrl()}/actress/${id}`;

  const breadcrumbs = [
    { label: "ホーム", href: "/" },
    { label: "女優一覧", href: "/actress" },
    { label: actress.name, href: `/actress/${id}` },
  ];

  const breadcrumbJsonLd = generateBreadcrumbJsonLd(breadcrumbs);
  const faqJsonLd = generateActressFaqJsonLd(faq, pageUrl);

  const personJsonLd = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "@id": pageUrl,
    url: pageUrl,
    name: `${actress.name}のAV出演動画・作品一覧`,
    mainEntity: {
      "@type": "Person",
      name: actress.name,
      image: actress.imageURL?.large,
      height: actress.height ? `${actress.height} cm` : undefined,
      birthDate: actress.birthday,
      homeLocation: actress.prefectures,
    },
  };

  return (
    <main className="mx-auto max-w-5xl px-4 py-6 md:py-10">
      <Breadcrumb items={breadcrumbs} />

      <ActressDetailHero actress={actress} workCount={works.length} />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      {faqJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
        />
      )}

      <ActressAiSections actress={actress} />

      <ActressFeaturedWorks works={featuredWorks} actressName={actress.name} />

      <section id="works" className="mb-10 scroll-mt-24 space-y-4">
        <div>
          <h2 className="text-2xl font-bold text-neutral-100 md:text-3xl">
            {actress.name}のAV出演動画・作品一覧
          </h2>
          <p className="mt-1 text-sm text-neutral-400">
            {actress.name}のAV出演作品を{works.length > 0 ? `${works.length}件` : ""}掲載しています。
            {featuredWorks.length > 0 && " 代表作以外の作品も以下で確認できます。"}
          </p>
        </div>
        {remainingWorks.length > 0 ? (
          <ActressWorksGrid works={remainingWorks} actressName={actress.name} />
        ) : featuredWorks.length > 0 ? (
          <p className="text-sm text-neutral-400">
            代表作以外の掲載作品はありません。
          </p>
        ) : (
          <ActressWorksGrid works={remainingWorks} actressName={actress.name} />
        )}

        {actress.listURL && (
          <div className="mt-6 flex flex-wrap gap-3">
            {actress.listURL.digital && (
              <a
                href={actress.listURL.digital}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-lg bg-site-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-site-primary-hover"
              >
                FANZAで{actress.name}の動画を見る
              </a>
            )}
            {actress.listURL.monthly && (
              <a
                href={actress.listURL.monthly}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-lg border border-white/20 bg-white/5 px-4 py-2.5 text-sm font-semibold text-neutral-100 transition hover:bg-white/10"
              >
                月額見放題で見る
              </a>
            )}
            {actress.listURL.mono && (
              <a
                href={actress.listURL.mono}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-lg border border-white/20 bg-white/5 px-4 py-2.5 text-sm font-semibold text-neutral-100 transition hover:bg-white/10"
              >
                DVDを探す
              </a>
            )}
          </div>
        )}
      </section>

      <ActressFaqSection faq={faq} actressName={actress.name} />

      <nav className="elev-1 mt-8 p-5 text-sm text-neutral-300">
        <p className="mb-2 font-semibold text-neutral-100">関連ページ</p>
        <ul className="flex flex-wrap gap-x-4 gap-y-2">
          <li>
            <Link href="/actress" className="text-site-accent hover:text-site-accent">
              女優一覧
            </Link>
          </li>
          <li>
            <Link href="/videoa" className="text-site-accent hover:text-site-accent">
              動画(AV)一覧
            </Link>
          </li>
          <li>
            <Link href="/ranking/actress/access" className="text-site-accent hover:text-site-accent">
              女優ランキング
            </Link>
          </li>
          <li>
            <Link href="/ranking/videoa/weekly" className="text-site-accent hover:text-site-accent">
              週間ランキング
            </Link>
          </li>
        </ul>
      </nav>
    </main>
  );
}
