import type { Metadata } from "next";
import { generatePageMeta } from "@/lib/metadata";
import { generateDmmPremiumFaqJsonLd } from "@/lib/dmmPremium";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || "https://www.fanzaportal.com";

export const metadata: Metadata = generatePageMeta({
  pageTitle: "DMMプレミアムとは・特典・お得な使い方まとめ",
  path: "/dmm-premium",
  description:
    "DMMプレミアムの概要、動画・読み放題・ポイント特典、初回お試しなどを分かりやすく紹介。FANZA/DMMのサービスをまとめてお得に使うための参考ページです。",
}).metadata;

export default function DmmPremiumLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const faqJsonLd = generateDmmPremiumFaqJsonLd(`${siteUrl}/dmm-premium`);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      {children}
    </>
  );
}
