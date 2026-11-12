import type { Metadata } from "next";
import { generatePageMeta } from "@/lib/metadata";

export const metadata: Metadata = generatePageMeta({
  pageTitle: "サイトについて・運営情報・利用規約・プライバシーポリシー",
  path: "/about",
  description:
    "運営方針、利用規約、プライバシーポリシー、特定商取引法に基づく表記を掲載。お問い合わせ先やサイトの取り扱い内容を確認できます。",
}).metadata;

export default function AboutPage() {
  return (
    <main className="max-w-2xl mx-auto p-6 text-neutral-300 space-y-6">
      <h1 className="text-2xl font-bold text-site-accent mb-4">サイトについて</h1>

      {/* 運営者情報 */}
      <section className="elev-1 space-y-2 p-5">
        <h2 className="text-lg font-semibold text-neutral-100">運営者情報</h2>
        <p>当サイトは個人開発により運営されています。</p>
        <p>
          ご連絡は以下のSNSアカウントまでお願いいたします。<br />
          <a
            href="https://x.com/Ren47291"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#1DA1F2] hover:underline"
          >
            @Ren47291
          </a>
        </p>
      </section>

      {/* 利用規約 */}
      <section className="elev-1 space-y-2 p-5">
        <h2 className="text-lg font-semibold text-neutral-100">利用規約</h2>
        <p>当サイトの利用にあたり、著作権侵害、誹謗中傷、違法行為は禁止です。コンテンツは参考情報として提供しています。</p>
      </section>

      {/* プライバシーポリシー */}
      <section className="elev-1 space-y-2 p-5">
        <h2 className="text-lg font-semibold text-neutral-100">プライバシーポリシー</h2>
        <p>アクセスログやCookieを使用し、サイト改善や広告配信に利用します。個人情報はSNS以外で取得していません。</p>
      </section>

      {/* 特定商取引法に基づく表記 */}
      <section className="elev-1 space-y-2 p-5">
        <h2 className="text-lg font-semibold text-neutral-100">特定商取引法に基づく表記</h2>
        <p>本サイトはアフィリエイトプログラムを利用しており、販売行為は行っていません。商品の詳細・購入は公式サイトをご確認ください。</p>
      </section>
    </main>
  );
}
