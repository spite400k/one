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
      <h1 className="text-2xl font-bold text-site-fg mb-4 sm:text-3xl">{h1}</h1>
      <details className="rounded-xl border border-site-border bg-site-surface/80 px-4 py-3 text-sm text-site-muted open:bg-site-surface sm:px-6">
        <summary className="cursor-pointer list-none text-site-muted hover:text-site-fg [&::-webkit-details-marker]:hidden">
          {detailsSummary}
        </summary>
        <section className="mt-3 border-t border-site-border pt-4 leading-relaxed text-site-muted">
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
