import type { Metadata } from "next";
import Link from "next/link";
import { generatePageMeta } from "@/lib/metadata";

const pageMeta = generatePageMeta({
  pageTitle: "セール・キャンペーン一覧｜割引・期間限定特典",
  path: "/campaigns",
  description:
    "開催中のセール・キャンペーン・割引情報を一覧でチェック。終了間近の特典やこれから始まる企画もまとめて確認し、お得に作品を探せます。",
});

export const metadata: Metadata = pageMeta.metadata;

export default function CampaignsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <header className="mx-auto mb-6 max-w-6xl px-4 sm:px-6">
        <h1 className="text-2xl font-bold text-neutral-100 sm:text-3xl">
          {pageMeta.h1Text}
        </h1>
      </header>
      <section
        className="mx-auto mb-8 max-w-6xl rounded-2xl border border-site-primary/30 bg-gradient-to-br from-site-primary/10 via-neutral-900 to-orange-500/10 px-4 py-6 leading-relaxed text-neutral-300 sm:px-6"
        aria-labelledby="campaigns-page-intro-heading"
      >
        <h2 id="campaigns-page-intro-heading" className="mb-3 text-lg font-semibold text-neutral-100">
          セール・キャンペーン一覧の使い方
        </h2>
        <p className="mb-3 text-sm sm:text-base">
          本ページでは、FANZA で現在開催中の<strong className="font-semibold">割引キャンペーン</strong>
          をまとめて確認できます。キャンペーンごとに対象作品をカード形式で並べ、割引率や終了予定日が近い企画から順に探せるようにしています。手動で登録した大型セールのバナーと、API から取得した自動キャンペーンの両方を扱います。
        </p>
        <p className="mb-3 text-sm sm:text-base">
          タブ「開催中（割引率順）」は割引の大きい順に並べ替え、「開催中（終了間近）」は終了日が近い順に並べ替えます。各作品カードから詳細ページへ進み、無料サンプルやあらすじを確認したうえで、FANZA 公式の購入・視聴へ進んでください。
        </p>
        <p className="text-sm sm:text-base text-neutral-400">
          特典内容・対象期間・価格は変更されることがあります。購入前は必ず公式サイトの表示をご確認ください。新着作品の流れだけを追いたい場合は
          <Link href="/new" className="text-site-accent underline hover:text-site-accent">
            新着一覧
          </Link>
          、ジャンル内の人気作を知りたい場合は
          <Link href="/ranking/videoa/weekly" className="text-site-accent underline hover:text-site-accent">
            週間ランキング
          </Link>
          、月額での見放題・ポイント特典は
          <Link href="/dmm-premium" className="text-site-accent underline hover:text-site-accent">
            DMMプレミアム
          </Link>
          も参照できます。
        </p>
      </section>
      {children}
    </>
  );
}
