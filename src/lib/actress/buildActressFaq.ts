import type { DMMActress } from "@/types/dmmActress";
import type { ActressWork } from "./fetchActressWorks";
import { pickFeaturedWorks } from "./pickFeaturedWorks";

export type ActressFaqItem = {
  question: string;
  answer: string;
};

function trimAnswer(text: string, max = 320): string {
  const t = text.trim();
  if (t.length <= max) return t;
  return `${t.slice(0, max)}…`;
}

export function buildActressFaq(
  actress: DMMActress,
  works: ActressWork[],
): ActressFaqItem[] {
  const name = actress.name;
  const items: ActressFaqItem[] = [];

  if (actress.height) {
    items.push({
      question: `${name}の身長は？`,
      answer: `${name}の身長は${actress.height}cmです。`,
    });
  }

  if (actress.bust && actress.waist && actress.hip) {
    items.push({
      question: `${name}のスリーサイズは？`,
      answer: `バスト${actress.bust}cm・ウエスト${actress.waist}cm・ヒップ${actress.hip}cmです。`,
    });
  }

  if (actress.prefectures) {
    items.push({
      question: `${name}の出身地は？`,
      answer: `${name}の出身地は${actress.prefectures}です。`,
    });
  }

  if (actress.birthday) {
    items.push({
      question: `${name}の生年月日は？`,
      answer: `${name}の生年月日は${actress.birthday}です。`,
    });
  }

  items.push({
    question: `${name}の出演作品はどこで見られる？`,
    answer:
      works.length > 0
        ? `本ページで${works.length}作品を掲載しています。各作品の詳細ページから無料サンプル動画の確認やFANZA公式サイトでの購入・視聴ができます。`
        : `${name}の出演作品はFANZA公式サイトでも検索できます。本サイトの動画(AV)一覧や週間ランキングから関連作品を探すこともできます。`,
  });

  const featured = pickFeaturedWorks(works, 3);
  if (featured.length > 0) {
    const titles = featured.map((w) => `『${w.title}』`).join("、");
    items.push({
      question: `${name}の代表作・注目作は？`,
      answer: `${name}の注目作として${titles}などを本ページで紹介しています。詳細ページからサンプルや購入ページへ進めます。`,
    });
  }

  if (actress.ai_summary?.trim()) {
    items.push({
      question: `${name}の特徴・魅力は？`,
      answer: trimAnswer(actress.ai_summary),
    });
  }

  if (actress.ai_career?.trim()) {
    items.push({
      question: `${name}のキャリアは？`,
      answer: trimAnswer(actress.ai_career),
    });
  }

  if (actress.ai_appeal?.trim()) {
    items.push({
      question: `${name}の魅力ポイントは？`,
      answer: trimAnswer(actress.ai_appeal),
    });
  }

  return items;
}

export function generateActressFaqJsonLd(
  faq: ActressFaqItem[],
  pageUrl: string,
) {
  if (faq.length === 0) return null;

  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${pageUrl}#faq`,
    mainEntity: faq.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}
