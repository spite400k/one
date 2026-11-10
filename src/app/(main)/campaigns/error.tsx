"use client";

export default function CampaignsError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="px-4 py-8 text-center">
      <p className="mb-4 text-sm text-neutral-300">
        キャンペーン情報の取得に失敗しました。
      </p>
      <button
        type="button"
        onClick={reset}
        className="rounded-full bg-rose-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-rose-700"
      >
        再読み込み
      </button>
    </div>
  );
}
