"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

type Props = {
  children: ReactNode;
  /** 少し手前で読み込み開始（例: 400px） */
  rootMargin?: string;
  /** 表示前の最小高さ（レイアウトシフト抑制） */
  minHeight?: string;
  fallback?: ReactNode;
};

/**
 * ビューポートに近づくまで子を描画しない（関連カルーセル等の遅延マウント用）
 */
export default function DeferredViewport({
  children,
  rootMargin = "320px",
  minHeight = "12rem",
  fallback,
}: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [show, setShow] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || show) return;

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShow(true);
          io.disconnect();
        }
      },
      { rootMargin, threshold: 0 }
    );

    io.observe(el);
    return () => io.disconnect();
  }, [show, rootMargin]);

  return (
    <div ref={ref} className="w-full">
      {show ? (
        children
      ) : (
        fallback ?? (
          <div
            className="rounded-lg bg-muted/40 animate-pulse"
            style={{ minHeight }}
            aria-hidden
          />
        )
      )}
    </div>
  );
}
