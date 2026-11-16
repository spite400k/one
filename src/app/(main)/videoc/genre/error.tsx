"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function Error({
  error,
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Genre Page Error:", error);
  }, [error]);

  return (
    <div className="container mx-auto px-4 py-12 text-center">
      <h1 className="text-2xl font-bold mb-4">
        ジャンル情報の取得に失敗しました
      </h1>

      <p className="text-site-muted mb-6">
        一時的なエラーが発生している可能性があります。
        しばらく時間をおいて再度お試しください。
      </p>

      <div className="flex justify-center gap-4">
        <button
          onClick={() => reset()}
          className="px-6 py-2 rounded bg-site-primary text-white hover:bg-site-primary-hover"
        >
          再読み込み
        </button>

        <Link
          href="/"
          className="px-6 py-2 rounded border border-site-border hover:bg-site-hover"
        >
          トップへ戻る
        </Link>
      </div>
    </div>
  );
}
