"use client";

import { useEffect } from "react";
import Link from "next/link";
import AccessLogger from "@/components/AccessLogger";
import { trackAffiliateClick } from "@/lib/gtag";
import { sendAccessLog } from "@/lib/sendAccessLog";
import {
  DMM_PREMIUM_AFFILIATE_URL,
  DMM_PREMIUM_FAQ,
} from "@/lib/dmmPremium";

export default function DMMPremiumPage() {
  // FANZA公式バナーをクライアントサイドでロード
  useEffect(() => {
    const script = document.createElement("script");
    script.src =
      "https://widget-view.dmm.co.jp/js/banner_placement.js?affiliate_id=adultselectl-004&banner_id=1277_640_200";
    script.async = true;
    document.body.appendChild(script);
  }, []);

  const onAffiliateClick = (screenId: string) => {
    sendAccessLog({ accessType: "button_click", screenId });
    trackAffiliateClick("DMMプレミアム", "dmm-premium");
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 text-neutral-100">
      <AccessLogger accessType="display" screenId="DmmPremium" />

      {/* ヒーロー */}
      <section className="mb-12 text-center">
        <h1 className="mb-6 text-3xl font-bold text-white">
          DMMプレミアムとは？特典・メリットまとめ
        </h1>
        <p className="mb-8 text-lg leading-relaxed text-neutral-300">
          DMMプレミアムは、動画・読み放題・ポイント特典など、DMMのサービスをまとめてお得に楽しめるサブスクです。
          初回登録時550円分のポイント付与もあるので、お試し無料で利用できます。
        </p>
        <a
          href={DMM_PREMIUM_AFFILIATE_URL}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => onAffiliateClick("DmmPremiumCTAHero")}
          className="inline-block rounded-xl bg-orange-500 px-8 py-4 text-xl font-bold text-white shadow-lg transition hover:bg-orange-600"
        >
          ▶ 今すぐDMMプレミアムを確認する
        </a>
      </section>

      {/* 特典セクション */}
      <section className="mb-12">
        <h2 className="mb-6 text-center text-2xl font-bold text-white">
          🎁 主な特典
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {[
            "FANZA TVで対象のアダルト作品が見放題！",
            "初回登録時 550円分 のポイント付与でお試し無料！",
            "プレミアム会員限定クーポン配布！",
            "FANZA動画の割引・ポイント増量！",
            "FANZAブックス割引クーポン！",
          ].map((text, idx) => (
            <div
              key={idx}
              className="rounded border border-white/10 border-l-4 border-l-orange-500 bg-neutral-900 p-4 shadow-sm"
            >
              <p className="text-neutral-100">{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FANZA公式バナー（外部ウィジェットは黒文字のため白背景で囲む） */}
      <section className="mb-12 text-center">
        <div className="mx-auto max-w-2xl overflow-hidden rounded-xl border border-white/10 bg-white p-4 shadow-sm">
          <ins className="widget-banner block min-h-[200px]" />
        </div>
      </section>

      {/* 月額料金 */}
      <section className="mb-12 text-center">
        <h2 className="mb-4 text-2xl font-bold text-white">💰 月額料金</h2>
        <p className="text-lg text-neutral-300">
          月額料金は{" "}
          <b className="font-bold text-orange-400">550円</b>
          。ぶっちゃけ作品買うより安い！
        </p>
      </section>

      {/* おすすめな人 */}
      <section className="mb-12">
        <h2 className="mb-6 text-center text-2xl font-bold text-white">
          👍 こんな人におすすめ
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-1">
          {[
            "FANZA TVをよく見る人",
            "FANZAブックスを毎月購入する人",
            "FANZAで動画を買う人",
          ].map((text, idx) => (
            <div
              key={idx}
              className="mx-auto w-full rounded border border-white/10 border-l-4 border-l-orange-500 bg-neutral-900 p-4 shadow-sm md:w-1/2"
            >
              <p className="text-neutral-100">{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="mb-12">
        <h2 className="mb-6 text-center text-2xl font-bold text-white">
          よくある質問
        </h2>
        <div className="space-y-3">
          {DMM_PREMIUM_FAQ.map((item) => (
            <details
              key={item.question}
              className="group rounded-xl border border-white/10 bg-neutral-900/50 px-4 py-3 open:bg-neutral-900/80"
            >
              <summary className="cursor-pointer list-none font-medium text-neutral-100 marker:content-none [&::-webkit-details-marker]:hidden">
                <span className="text-orange-400">Q.</span> {item.question}
              </summary>
              <p className="mt-3 border-t border-white/10 pt-3 text-sm leading-relaxed text-neutral-300">
                <span className="font-medium text-neutral-400">A.</span>{" "}
                {item.answer}
              </p>
            </details>
          ))}
        </div>
      </section>

      {/* 関連リンク */}
      <section className="mb-12 text-center text-sm text-neutral-400">
        <p>
          期間限定のお得情報は
          <Link
            href="/campaigns"
            className="mx-1 text-site-accent underline hover:text-site-accent"
          >
            セール・キャンペーン一覧
          </Link>
          、人気作品は
          <Link
            href="/ranking/videoa/weekly"
            className="mx-1 text-site-accent underline hover:text-site-accent"
          >
            週間ランキング
          </Link>
          、新作の流れは
          <Link
            href="/new"
            className="mx-1 text-site-accent underline hover:text-site-accent"
          >
            新着一覧
          </Link>
          もあわせてどうぞ。
        </p>
      </section>

      {/* 最後のCTA */}
      <section className="mb-12 text-center">
        <a
          href={DMM_PREMIUM_AFFILIATE_URL}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => onAffiliateClick("DmmPremiumCTAFooter")}
          className="inline-block rounded-xl bg-orange-500 px-10 py-4 text-xl font-bold text-white shadow-lg transition hover:bg-orange-600"
        >
          ▶ DMMプレミアム特典を見る
        </a>
      </section>
    </div>
  );
}
