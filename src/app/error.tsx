"use client";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto max-w-lg px-4 py-16 text-center">
      <h2 className="mb-4 text-xl font-bold text-neutral-100">
        エラーが発生しました
      </h2>
      <p className="mb-6 text-sm text-neutral-300">
        {error.message || "ページの読み込みに失敗しました。"}
      </p>
      <button
        type="button"
        onClick={reset}
        className="rounded-full bg-site-primary px-6 py-2 text-sm font-medium text-white transition hover:bg-site-primary-hover"
      >
        再試行
      </button>
    </div>
  );
}
