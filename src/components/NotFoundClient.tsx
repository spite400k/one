"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { getBrandName } from "@/lib/siteConfig";

interface RecommendItem {
  content_id: string;
  title: string;
  href: string;
  thumbnail: string;
}

export default function NotFoundClient() {
  const [items, setItems] = useState<RecommendItem[]>([]);

  useEffect(() => {
    const fetchRecommend = async () => {
      try {
        const res = await fetch("/api/recommend/random");
        if (!res.ok) return;

        const data = await res.json();
        if (!Array.isArray(data)) return;

        setItems(data);
      } catch (err) {
        console.error("おすすめ取得エラー:", err);
      }
    };

    fetchRecommend();
  }, []);

  return (
    <main className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-b from-site-bg to-site-surface text-center px-6">
      <div className="max-w-md mt-10">
        <div className="floating mb-6">
          <Image
            src="/images/404_cute.png"
            alt="ページが見つかりません"
            width={220}
            height={220}
            className="mx-auto"
          />
        </div>

        <h1 className="text-6xl font-extrabold text-site-accent mb-2">404</h1>

        <h2 className="text-2xl font-semibold text-site-fg mb-3">
          ページが見つかりません
        </h2>

        <p className="text-site-muted mb-8 leading-relaxed">
          お探しのページは削除されたか、URLが間違っている可能性があります。<br />
          迷子になってしまいました…。
        </p>

        <Link
          href="/"
          className="inline-block bg-red-600 text-white px-6 py-3 rounded-xl font-medium shadow-md hover:bg-red-700 transition pop-button"
        >
          ホームに戻る
        </Link>
      </div>

      {items.length > 0 && (
        <div className="mt-16 w-full max-w-2xl px-4">
          <h3 className="text-lg font-bold text-site-fg mb-4">
            あなたへのおすすめ作品
          </h3>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {items.map((item) => (
              <Link
                key={item.content_id}
                href={item.href}
                className="block p-2 rounded-lg border border-site-border bg-site-surface hover:shadow transition"
              >
                <Image
                  src={item.thumbnail}
                  alt={item.title}
                  width={200}
                  height={260}
                  className="rounded mb-2"
                />
                <p className="text-xs line-clamp-2">{item.title}</p>
              </Link>
            ))}
          </div>
        </div>
      )}

      <div className="mt-12 mb-6 text-sm text-neutral-500">
        © {new Date().getFullYear()} {getBrandName()}
      </div>

      <style jsx>{`
        .floating {
          animation: float 3s ease-in-out infinite;
        }
        @keyframes float {
          0% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-10px);
          }
          100% {
            transform: translateY(0);
          }
        }

        .pop-button {
          transition: transform 0.15s ease;
        }
        .pop-button:hover {
          transform: scale(1.06);
        }
        .pop-button:active {
          transform: scale(0.95);
        }
      `}</style>
    </main>
  );
}
