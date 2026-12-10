"use client";
import { useEffect, useState, useRef, useMemo, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSwipeable } from "react-swipeable";
import { sendAccessLog } from "@/lib/sendAccessLog";
import { trackAffiliateClick } from "@/lib/gtag";

export interface SampleImagesViewerProps {
  floor: string;
  product_id: string;
  affiliateUrl: string;
  sample_images?: (string | { image: string })[];
  title?: string;
  contentId?: string;

  // ▼ 推薦ロジック用
  series?: string;
  genres?: string[];
  maker?: string;
  label?: string;
}

interface RecommendItem {
  series: string | undefined;
  genres: string[] | undefined;
  maker: string | undefined;
  label: string | undefined;
  content_id: string;
  title: string;
  image_large_url: string;
  floor: string;
}

/** Supabase Storage 版 + サンプル画像ビューア + おすすめ作品 */
export default function SampleImagesViewer({
  floor,
  product_id,
  affiliateUrl,
  sample_images,
  title,
  contentId,
  series,
  genres,
  maker,
  label,
}: SampleImagesViewerProps) {
  const [supabaseImages, setSupabaseImages] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [currentIndex, setCurrentIndex] = useState<number | null>(null);
  const preloadedImages = useRef<Record<number, HTMLImageElement>>({});

  /** --------------------------
   *   Supabase Storage から画像取得
   * --------------------------- */
  useEffect(() => {
    if (!product_id || !floor) return;

    const controller = new AbortController();
    let isActive = true;

    const fetchFromSupabase = async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `/api/dmm/image?floor=${floor}&contentId=${product_id}`,
          { signal: controller.signal }
        );

        if (!res.ok) throw new Error("Supabase fetch failed");
        const data = await res.json();

        // ✅ アンマウント済みなら state 更新をスキップ
        if (!isActive || controller.signal.aborted) return;

        if (Array.isArray(data.images)) {
          setSupabaseImages([...data.images].sort((a, b) => a.localeCompare(b)));
        } else {
          setSupabaseImages([]);
        }
      } catch (err) {
        if (controller.signal.aborted) {
          console.log("[Supabase FETCH] 中断されました");
          return;
        }
        console.error("[Supabase FETCH ERROR]", err);
        if (isActive) setSupabaseImages([]);
      } finally {
        if (isActive) setLoading(false);
      }
    };

    fetchFromSupabase();

    return () => {
      // ✅ コンポーネント破棄時にキャンセル
      isActive = false;
      controller.abort();
    };
  }, [floor, product_id]);

  /** --------------------------
   *   Supabase + DMM sample_images 統合
   * --------------------------- */
  const allImages = useMemo(() => {
    const merged = [...supabaseImages];
    if (sample_images && sample_images.length > 0) {
      sample_images.forEach((img) => {
        if (typeof img === "string") merged.push(img);
        else if (img?.image) merged.push(img.image);
      });
    }
    return merged;
  }, [supabaseImages, sample_images]);

  /** --------------------------
   *   画像プリロード
   * --------------------------- */
  useEffect(() => {
    if (currentIndex === null) return;
    const preloadIndexes = [currentIndex, currentIndex + 1, currentIndex + 2].filter(
      (i) => i >= 0 && i < allImages.length
    );

    preloadIndexes.forEach((i) => {
      if (!preloadedImages.current[i]) {
        const img = new window.Image();
        img.src = allImages[i];
        preloadedImages.current[i] = img;
      }
    });
  }, [currentIndex, allImages]);

  const [recommend, setRecommend] = useState<RecommendItem[]>([]);

  /** --------------------------
   *   おすすめ作品
   * --------------------------- */
  const fetchRecommend = useCallback(async () => {
    const cand: { type: string; value: string | string[] | undefined }[] = [
      { type: "series", value: series },
      { type: "genre", value: genres },
      { type: "maker", value: maker },
      { type: "label", value: label },
    ];

    const results: RecommendItem[] = [];

    // ------------------------------
    // ① 共通候補を最大値まで集める
    // ------------------------------
    for (const c of cand) {
      if (!c.value) continue;

      const keyword = Array.isArray(c.value)
        ? c.value[Math.floor(Math.random() * c.value.length)]
        : c.value;

      try {
        const params = new URLSearchParams({
          type: c.type,
          value: String(keyword),
          excludeId: product_id,
          floor,
        });
        const res = await fetch(`/api/works/related?${params.toString()}`);

        const json = await res.json();
        const list: RecommendItem[] = json.data || [];

        // ランダムシャッフル
        const shuffled = [...list].sort(() => Math.random() - 0.5);

        for (const item of shuffled) {
          if (results.length >= 20) break; // 20件まで集める
          if (!results.find((r) => r.content_id === item.content_id)) {
            results.push(item);
          }
        }
      } catch (err) {
        console.error("[Recommend Fetch ERROR]", err);
      }
    }

    // ------------------------------
    // ② スコアリング
    // ------------------------------
    const scored = results.map((r) => {
      let score = 0;

      if (r.floor === floor) score += 120;
      if (r.series && r.series === series) score += 100;

      if (genres && r.genres) {
        const intersect = r.genres.filter((g: string) => genres.includes(g));
        if (intersect.length > 0) score += 70;
      }

      if (r.maker === maker) score += 40;
      if (r.label === label) score += 20;

      return { ...r, score };
    });

    if (scored.length === 0) {
      setRecommend([]);
      return;
    }

    // ------------------------------
    // ③ スコア順にソートして 3 件返す
    // ------------------------------
    const top3 = scored
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);

    setRecommend(top3);
  }, [floor, product_id, series, genres, maker, label]);

  useEffect(() => {
    fetchRecommend();
  }, [fetchRecommend]);

  /** --------------------------
   *   キーボード操作
   * --------------------------- */
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (currentIndex === null) return;
      if (e.key === "Escape") {
        setCurrentIndex(null);
      } else if (e.key === "ArrowRight") {
        setCurrentIndex((prev) =>
          prev !== null && prev < allImages.length ? prev + 1 : prev
        );
      } else if (e.key === "ArrowLeft") {
        setCurrentIndex((prev) =>
          prev !== null && prev > 0 ? prev - 1 : prev
        );
      }
    };

    if (currentIndex !== null) {
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [currentIndex, allImages.length]);

  /** --------------------------
   *   スワイプ操作
   * --------------------------- */
  const swipeHandlers = useSwipeable({
    onSwipedLeft: () =>
      setCurrentIndex((prev) =>
        prev !== null && prev < allImages.length ? prev + 1 : prev
      ),
    onSwipedRight: () =>
      setCurrentIndex((prev) =>
        prev !== null && prev > 0 ? prev - 1 : prev
      ),
    trackMouse: true,
  });

  /** --------------------------
   *   画像ビューア（ローディング）
   * --------------------------- */
  if (loading) {
    return (
      <div className="relative w-full h-48 ">
        <div className="absolute inset-0 flex items-center justify-center bg-site-primary/10 backdrop-blur-sm z-50">
          <div className="animate-spin h-10 w-10 border-4 border-site-primary border-t-transparent rounded-full"></div>
        </div>
      </div>
    );
  }


  return (
    <>
      {/* サムネイル */}
      <div className="overflow-x-auto scrollbar-thin scrollbar-thumb-neutral-600 scrollbar-track-neutral-900">
        <div className="flex space-x-2 px-4">
          {allImages.map((img, idx) => (
            <div
              key={idx}
              className="flex-shrink-0 w-32 snap-center cursor-pointer relative aspect-[2/3] bg-site-primary/10 mx-4"
              onClick={() => setCurrentIndex(idx)}
            >
              <Image
                src={img}
                alt={`sample-${idx}`}
                width={240}
                height={360}
                className="object-contain rounded shadow"
                loading="lazy"
              />
            </div>
          ))}

          {/* FANZAリンク */}
          {affiliateUrl && (
            <div
              className="flex-shrink-0 w-32 h-48 flex flex-col items-center justify-center bg-site-primary text-white rounded-lg shadow-lg snap-center cursor-pointer"
              onClick={() => setCurrentIndex(allImages.length)}
            >
              <span className="text-sm font-bold">FANZA公式</span>
              <span className="text-xs mt-1">▶ 詳細ページ</span>
            </div>
          )}
        </div>
      </div>

      {/* モーダル */}
      {currentIndex !== null && (
        <div
          className="fixed inset-0 pt-1 bg-black bg-opacity-90 flex items-center justify-center z-50"
          {...swipeHandlers}
        >
          {/* 閉じる */}
          <button
            className="absolute top-20 right-4 text-white text-2xl bg-black/50 rounded-full w-10 h-10 flex items-center justify-center hover:text-red-500 z-100"
            onClick={() => setCurrentIndex(null)}
          >
            ✕
          </button>

          {/* 左矢印 */}
          {currentIndex > 0 && (
            <button
              className="absolute left-0 top-0 h-full w-1/4 flex items-center justify-start text-white text-5xl hover:bg-black/20 transition cursor-pointer select-none"
              onClick={() => setCurrentIndex((prev) => (prev ?? 0) - 1)}
            >
              <span className="pl-4 opacity-70">‹</span>
            </button>
          )}

          {/* メイン画像 */}
          <div className="relative w-11/12 h-5/6 flex items-center justify-center">
            {currentIndex < allImages.length ? (
              <Image
                src={allImages[currentIndex]}
                alt={`sample-large-${currentIndex}`}
                fill
                className="object-contain"
                loading="lazy"
              />
            ) : (
              <div className="flex flex-col md:flex-row items-center justify-center text-center text-white gap-3">
                <div className="flex flex-col items-center">
                  <span className="whitespace-nowrap">さらに詳しくはこちら</span>
                  <a
                    href={affiliateUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => {
                      sendAccessLog({
                        accessType: "button_click",
                        screenId: "SampleImagesViewer",
                        itemId: contentId ?? "none",
                      });
                      trackAffiliateClick(title ?? "", contentId);
                    }}
                    className="px-6 py-3 bg-blue-600 text-lg rounded-lg shadow-lg hover:bg-blue-700 whitespace-nowrap"
                  >
                    FANZA公式ページへ
                  </a>
                </div>
                <div className="flex flex-col items-center mt-1 md:mt-8 w-full">
                  {/* --------------------------
                      🔥 おすすめ作品（重み付き）
                  --------------------------- */}
                  <div className="mt-6">
                    <h2 className="text-lg font-bold mb-3">あなたへのおすすめ作品</h2>

                    {recommend.length > 0 ? (
                      <div className="grid grid-cols-1 gap-4  mx-auto">
                        <div className="flex flex-col gap-4 items-center">
                          {recommend.map((item) => (
                            <Link
                              href={`/${item.floor}/${item.content_id}`}
                              key={item.content_id}
                              className="flex items-center w-full space-x-4 p-2 rounded-lg border border-site-border hover:bg-site-hover hover:text-site-fg transition"
                            >
                              <div className="relative w-24 h-[160px] rounded overflow-hidden bg-site-hover">
                                <Image
                                  src={item.image_large_url}
                                  alt={item.title}
                                  fill
                                  className="object-contain"
                                  loading="lazy"
                                />
                              </div>
                              <p className="flex-1 font-medium">{item.title}</p>
                            </Link>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <p className="text-site-muted text-sm">おすすめ作品を取得できませんでした。</p>
                    )}
                  </div>

                </div>
              </div>
            )}
          </div>

          {/* 右矢印 */}
          {currentIndex < allImages.length && (
            <button
              className="absolute right-0 top-0 h-full w-1/4 flex items-center justify-end text-white text-5xl hover:bg-black/20 transition cursor-pointer select-none"
              onClick={() => setCurrentIndex((prev) => (prev ?? 0) + 1)}
            >
              <span className="pr-4 opacity-70 hover:opacity-100 transition">›</span>
            </button>
          )}
        </div>
      )}

    </>
  );
}
