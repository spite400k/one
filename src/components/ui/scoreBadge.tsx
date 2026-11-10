export type ScoreStatus = "hidden" | "new" | "developing" | "stable";
export type TrustLevel = "low" | "medium" | "high";

interface Props {
  status: ScoreStatus;
  trustLevel?: TrustLevel;
  show?: boolean;
}

export default function ScoreBadge({
  status,
  trustLevel = "low",
  show = true,
}: Props) {
  // 🔴 非表示
  if (!show || status === "hidden") {
    return null;
  }

  // 🟢 新作
  if (status === "new") {
    return (
      <span className="px-2 py-1 text-xs bg-orange-100 text-orange-600 rounded">
        🆕 新着（スコア集計中）
      </span>
    );
  }

  // 🟡 成長中
  if (status === "developing") {
    return (
      <span className="px-2 py-1 text-xs bg-yellow-100 text-yellow-700 rounded">
        🔥 急上昇中
      </span>
    );
  }

  // 🔵 安定（信頼度で色変化）
  if (status === "stable") {
    const colorClass =
      trustLevel === "high"
        ? "bg-green-100 text-green-700"
        : "bg-emerald-100 text-emerald-600";

    return (
      <span className={`px-2 py-1 text-xs rounded ${colorClass}`}>
        ⭐ 人気確定
      </span>
    );
  }

  return null;
}