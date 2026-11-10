"use client";

import { useState, useEffect } from "react";
import Image from "next/image";

interface SampleImagesProps {
  images: string[];
}

export default function SampleImages({ images }: SampleImagesProps) {
  const [currentIndex, setCurrentIndex] = useState<number | null>(null);

  // キーボード操作
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (currentIndex === null) return;

      if (e.key === "Escape") {
        setCurrentIndex(null);
      } else if (e.key === "ArrowRight") {
        setCurrentIndex((prev) =>
          prev !== null ? (prev + 1) % images.length : prev
        );
      } else if (e.key === "ArrowLeft") {
        setCurrentIndex((prev) =>
          prev !== null ? (prev - 1 + images.length) % images.length : prev
        );
      }
    };

    if (currentIndex !== null) {
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [currentIndex, images.length]);

  return (
    <div className="mt-4">
      <h2 className="font-semibold mb-2">サンプル画像</h2>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
        {images.map((img, idx) => (
          <div
            key={idx}
            className="relative w-full aspect-[4/3] cursor-pointer"
            onClick={() => setCurrentIndex(idx)}
          >
            <Image
              src={img}
              alt={`sample-${idx}`}
              fill
              className="rounded-md border object-cover"
            />
          </div>
        ))}
      </div>

      {/* モーダル */}
      {currentIndex !== null && (
        <div
          className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50"
          onClick={() => setCurrentIndex(null)}
        >
          <div
            className="relative w-11/12 md:w-3/4 lg:w-1/2 flex items-center"
            onClick={(e) => e.stopPropagation()} // 背景クリックでは閉じるが中は閉じない
          >
            {/* 左ボタン */}
            <button
              onClick={() =>
                setCurrentIndex((prev) =>
                  prev !== null
                    ? (prev - 1 + images.length) % images.length
                    : prev
                )
              }
              className="absolute left-0 top-1/2 -translate-y-1/2 bg-black/50 text-white px-3 py-2 rounded-full"
            >
              ←
            </button>

            {/* 画像 */}
            <Image
              src={images[currentIndex]}
              alt={`拡大表示-${currentIndex}`}
              width={1200}
              height={800}
              className="rounded shadow-lg object-contain w-full h-auto"
            />

            {/* 右ボタン */}
            <button
              onClick={() =>
                setCurrentIndex((prev) =>
                  prev !== null ? (prev + 1) % images.length : prev
                )
              }
              className="absolute right-0 top-1/2 -translate-y-1/2 bg-black/50 text-white px-3 py-2 rounded-full"
            >
              →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
