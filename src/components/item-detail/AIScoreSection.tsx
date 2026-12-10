"use client";

import type { DMMItem } from "@/types/dmm";
import type { DmmAiReviewSummaries } from "./aiReviewTypes";

type Props = {
  item: DMMItem;
  aiReview: DmmAiReviewSummaries | null;
  /** SSR 済みレビュー要約の重複表示を抑止 */
  hideReviewDigest?: boolean;
};

function getScoreTierStyle(score: number | undefined) {
  if (score === undefined || score === null) {
    return {
      container: "elev-2",
      label: "text-site-muted",
      score: "text-site-fg",
      denominator: "text-neutral-500",
    };
  }
  if (score === 100) {
    return {
      container:
        "rounded-xl border border-yellow-400/55 bg-linear-to-br from-yellow-500/30 via-amber-400/20 to-orange-500/25 shadow-lg shadow-yellow-500/25 ring-1 ring-yellow-300/30",
      label: "text-yellow-800 dark:text-yellow-300/90",
      score: "text-yellow-900 dark:text-yellow-200",
      denominator: "text-yellow-700/80 dark:text-yellow-400/70",
    };
  }
  if (score >= 90) {
    return {
      container:
        "rounded-xl border border-fuchsia-500/45 bg-linear-to-br from-fuchsia-500/25 via-site-primary/15 to-site-primary-hover/15 shadow-md shadow-fuchsia-500/20 ring-1 ring-fuchsia-400/25",
      label: "text-fuchsia-800 dark:text-fuchsia-300/85",
      score: "text-fuchsia-900 dark:text-fuchsia-200",
      denominator: "text-fuchsia-700/80 dark:text-fuchsia-400/65",
    };
  }
  if (score >= 80) {
    return {
      container:
        "rounded-xl border border-amber-500/40 bg-linear-to-br from-amber-500/20 to-orange-500/15 shadow-md shadow-amber-500/15 ring-1 ring-amber-400/20",
      label: "text-amber-800 dark:text-amber-300/85",
      score: "text-amber-900 dark:text-amber-200",
      denominator: "text-amber-700/80 dark:text-amber-400/65",
    };
  }
  return {
    container: "elev-2",
    label: "text-site-muted",
    score: "text-site-fg",
    denominator: "text-neutral-500",
  };
}

function ScoreCell({
  label,
  value,
}: {
  label: string;
  value: number | undefined;
}) {
  const v = value;
  const show = v !== undefined && v !== null;
  const tier = getScoreTierStyle(show ? v : undefined);
  return (
    <div className={`p-4 ${tier.container}`}>
      <p className={`text-xs font-medium ${tier.label}`}>{label}</p>
      <p className={`mt-2 text-2xl font-extrabold tabular-nums ${tier.score}`}>
        {show ? v : "—"}
      </p>
      <p
        className={`mt-0.5 min-h-[1rem] text-[11px] leading-none ${show ? tier.denominator : "invisible"}`}
        aria-hidden={!show}
      >
        / 100
      </p>
    </div>
  );
}

export default function AIScoreSection({
  item,
  aiReview,
  hideReviewDigest = false,
}: Props) {
  const aiComment = item.auto_comment;
  const showReviewDigest = !hideReviewDigest && Boolean(aiReview?.review_digest);

  return (
    <section className="w-full border-t border-site-border pt-12">
      <h2 className="text-xl font-bold text-site-fg">AI評価</h2>
      <p className="mt-1 text-sm text-site-muted">
        レビューと評価をもとにした参考指標です
      </p>

      <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
        <ScoreCell label="人気スコア" value={aiReview?.current_score} />
        <ScoreCell label="内容力" value={aiReview?.content_score} />
        <ScoreCell label="感情インパクト" value={aiReview?.emotion_score} />
        <ScoreCell label="魅力" value={aiReview?.attraction_score} />
      </div>

      {(aiComment || showReviewDigest) && (
        <div className="mt-10 space-y-8 rounded-2xl border border-indigo-500/30 bg-linear-to-br from-indigo-500/10 to-site-surface p-6 md:p-8">
          {aiComment && (
            <div>
              <h3 className="text-sm font-semibold uppercase tracking-wide text-indigo-700 dark:text-indigo-300">
                AIコメント
              </h3>
              <p className="mt-3 text-base leading-relaxed text-site-fg whitespace-pre-line">
                {aiComment}
              </p>
            </div>
          )}
          {showReviewDigest && aiReview?.review_digest && (
            <div>
              <h3 className="text-sm font-semibold uppercase tracking-wide text-indigo-700 dark:text-indigo-300">
                レビュー要約
              </h3>
              <div className="mt-3 space-y-2 text-base leading-relaxed text-site-muted">
                {aiReview.review_digest.split("。").filter(Boolean).map((line, i) => (
                  <p key={i}>{line}。</p>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {item.auto_point && (
        <div className="mt-8 rounded-xl border border-amber-600/40 bg-amber-500/10 p-6 dark:border-amber-500/30">
          <h3 className="font-semibold text-amber-800 dark:text-amber-300">
            おすすめポイント
          </h3>
          <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-amber-950 dark:text-amber-100/90">
            {item.auto_point}
          </p>
        </div>
      )}
    </section>
  );
}
