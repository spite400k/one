"use client";

import { useEffect, useRef, useState } from "react";

export default function AutoAspectImage({
  src,
  alt,
  fit = "auto",
}: {
  src: string;
  alt: string;
  /** contain: 画像全体を表示（videoc 等の横長サムネ向け） */
  fit?: "auto" | "contain";
}) {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [isPortrait, setIsPortrait] = useState(true);

  const detect = (img: HTMLImageElement) => {
    if (!img.naturalWidth || !img.naturalHeight) return;
    setIsPortrait(img.naturalHeight >= img.naturalWidth);
  };

  useEffect(() => {
    const img = imgRef.current;
    if (!img) return;

    // 🔑 キャッシュ済みでもここで拾える
    if (img.complete) {
      detect(img);
    }
  }, [src]);

  if (fit === "contain") {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        className="aspect-video w-full bg-site-surface/40 object-contain transition-transform duration-300 group-hover:scale-[1.02]"
      />
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element -- naturalWidth/Height で縦横比を判定するため
    <img
      ref={imgRef}
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      onLoad={(e) => detect(e.currentTarget)}
      className={`
        w-full transition-transform duration-300 group-hover:scale-105
        ${isPortrait
          ? "aspect-[2/3] object-cover"
          : "aspect-[3/2] object-contain bg-black/5"}
      `}
    />
  );
}