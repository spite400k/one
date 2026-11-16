type SummaryProps = {
  summary: string;
};

export function WeeklyRankingSummarySection({ summary }: SummaryProps) {
  return (
    <section className="mb-10 rounded-xl border border-site-border bg-site-surface px-4 py-6 sm:px-6">
      <h2 className="mb-3 text-xl font-semibold text-site-fg">ランキング総評</h2>
      <p className="whitespace-pre-line text-sm leading-relaxed text-site-fg">
        {summary
          .split("。")
          .filter(Boolean)
          .map((line, i) => (
            <span key={i}>
              {line}。<br />
            </span>
          ))}
      </p>
    </section>
  );
}

type IntroProps = {
  label: string;
};

export function WeeklyRankingIntroSection({ label }: IntroProps) {
  return (
    <details className="mb-8 rounded-xl border border-site-border bg-site-surface/90 group">
      <summary className="cursor-pointer list-none px-4 py-4 text-sm font-semibold text-site-fg sm:px-6 [&::-webkit-details-marker]:hidden">
        {label}の週間ランキングについて
        <span className="ml-2 text-neutral-500 group-open:hidden">（説明を開く）</span>
      </summary>
      <div className="border-t border-site-border px-4 py-4 text-sm leading-relaxed text-site-muted sm:px-6">
        <p className="mb-3">
          <strong className="font-semibold text-site-fg">{label}</strong>
          の週次人気データに基づくチャートです。急上昇・初登場・先週比を併記し、過去週との比較もできます。
        </p>
        <p className="text-site-muted">
          購入・視聴は FANZA 公式サイトで行ってください。
          <a href="/new" className="ml-1 text-site-accent underline hover:text-site-accent">新着</a>
          ・
          <a href="/campaigns" className="text-site-accent underline hover:text-site-accent">キャンペーン</a>
          もあわせてご覧ください。
        </p>
      </div>
    </details>
  );
}
