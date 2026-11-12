type SummaryProps = {
  summary: string;
};

export function WeeklyRankingSummarySection({ summary }: SummaryProps) {
  return (
    <section className="mb-10 rounded-xl border border-white/10 bg-neutral-900 px-4 py-6 sm:px-6">
      <h2 className="mb-3 text-xl font-semibold text-neutral-100">ランキング総評</h2>
      <p className="whitespace-pre-line text-sm leading-relaxed text-neutral-100">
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
    <details className="mb-8 rounded-xl border border-white/10 bg-neutral-900/80 group">
      <summary className="cursor-pointer list-none px-4 py-4 text-sm font-semibold text-neutral-100 sm:px-6 [&::-webkit-details-marker]:hidden">
        {label}の週間ランキングについて
        <span className="ml-2 text-neutral-500 group-open:hidden">（説明を開く）</span>
      </summary>
      <div className="border-t border-white/10 px-4 py-4 text-sm leading-relaxed text-neutral-300 sm:px-6">
        <p className="mb-3">
          FANZA Portal 内の<strong className="font-semibold text-neutral-200">{label}カテゴリ週次データ</strong>
          に基づく TOP20 です。急上昇・初登場・先週比を併記し、過去週との比較もできます。
        </p>
        <p className="text-neutral-400">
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
