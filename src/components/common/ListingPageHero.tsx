import Link from "next/link";

type ListingPageHeroProps = {
  h1: string;
  intro: React.ReactNode;
  /** 折りたたみ見出し（省略時は「このページについて」） */
  detailsSummary?: string;
};

/** 一覧ページ用：サーバー描画の H1 と説明文（クローラー向け） */
export default function ListingPageHero({
  h1,
  intro,
  detailsSummary = "このページについて",
}: ListingPageHeroProps) {
  return (
    <header className="mb-8 max-w-7xl mx-auto">
      <h1 className="text-2xl font-bold text-neutral-100 mb-4 sm:text-3xl">{h1}</h1>
      <details className="rounded-xl border border-white/10 bg-neutral-900/60 px-4 py-3 text-sm text-neutral-300 open:bg-neutral-900 sm:px-6">
        <summary className="cursor-pointer list-none text-neutral-400 hover:text-neutral-200 [&::-webkit-details-marker]:hidden">
          {detailsSummary}
        </summary>
        <section className="mt-3 border-t border-white/10 pt-4 leading-relaxed text-neutral-300">
          {intro}
        </section>
      </details>
    </header>
  );
}

export function ListingIntroLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <Link href={href} className="text-site-accent underline hover:text-site-accent">
      {children}
    </Link>
  );
}
