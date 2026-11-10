/** DMMプレミアム LP・導線で共有する定数 */

export const DMM_PREMIUM_AFFILIATE_URL =
  "https://al.fanza.co.jp/?lurl=https%3A%2F%2Fpremium.dmm.co.jp%2Fbenefit%2F&af_id=adultselectl-002&ch=link_tool&ch_id=link";

export const DMM_PREMIUM_FAQ = [
  {
    question: "DMMプレミアムの月額料金はいくらですか？",
    answer:
      "月額550円（税込）です。初回登録時に550円分のポイントが付与されるため、お試し感覚で始められます。料金は変更される場合があるため、登録前に公式の表示をご確認ください。",
  },
  {
    question: "どんな特典がありますか？",
    answer:
      "FANZA TVの対象作品見放題、限定クーポン、FANZA動画の割引・ポイント増量、FANZAブックス割引クーポンなどが主な特典です。時期により内容が変わることがあります。",
  },
  {
    question: "解約はいつでもできますか？",
    answer:
      "はい。公式の会員メニューから解約手続きが可能です。次回更新日前に解約すれば、以降の課金を止められます。手順の詳細は公式ヘルプをご確認ください。",
  },
] as const;

export function generateDmmPremiumFaqJsonLd(pageUrl: string) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${pageUrl}#faq`,
    mainEntity: DMM_PREMIUM_FAQ.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}
