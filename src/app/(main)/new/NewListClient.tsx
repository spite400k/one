"use client";
import { getBrandPlaceholderPath } from "@/lib/brandImages";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { DMMItem } from "@/types/dmm";
import FanzaButton from "@/components/button/FanzaButton";
import { ArrowUpCircle, ChevronDown, ChevronRight, XCircle, Menu } from "lucide-react";
import { getNewListFloors } from "@/lib/newListScope";
import { getSiteConfig } from "@/lib/siteConfig";
import { typeMapping } from "@/lib/typeMapping";
import type { SiteFloorKey } from "@/types/siteConfig";
import AccessLogger from "@/components/AccessLogger";

type DailyCount = {
  date?: string;
  period?: string;
  count: number;
};

const FLOOR_CATEGORY_ICONS: Record<string, string> = {
  videoa: "🎬",
  videoc: "🎬",
  comic: "📖",
  photo: "📷",
  digital_doujin: "🖋",
};

function buildCategoryOptions() {
  const site = getSiteConfig();
  return site.features.floors
    .filter((key): key is SiteFloorKey => key !== "actress" && Boolean(typeMapping[key]))
    .map((key) => {
      const t = typeMapping[key];
      const icon = FLOOR_CATEGORY_ICONS[t.floor] ?? "📁";
      return { key: t.floor, label: `${icon}${t.label.ja}` };
    });
}

type Props = {
  initialArticles: DMMItem[];
};

export default function NewListClient({ initialArticles }: Props) {
  const categoryOptions = buildCategoryOptions();
  const showCategoryFilter = categoryOptions.length > 1;
  const allowedFloors = getNewListFloors();
  const [articles, setArticles] = useState<DMMItem[]>(initialArticles);
  const [comicImages, setComicImages] = useState<Record<string, string[]>>({});
  const [page, setPage] = useState(initialArticles.length > 0 ? 1 : 0);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(initialArticles.length > 0);
  const [showPageTop, setShowPageTop] = useState(false);
  const [dailyCounts, setDailyCounts] = useState<DailyCount[]>([]);
  const [expandedMonths, setExpandedMonths] = useState<string[]>([]);
  const [selectedPeriod, setSelectedPeriod] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [skipInitialFetch, setSkipInitialFetch] = useState(initialArticles.length > 0);

  const loaderRef = useRef<HTMLDivElement | null>(null);
  const filterInitialized = useRef(false);
  const limit = 1;

  const fetchArticles = async (pageNum: number, period?: string, category?: string) => {
    if (loading) return;
    setLoading(true);

    try {
      const params = new URLSearchParams({ page: String(pageNum), limit: String(limit) });
      if (period) params.append("period", period);
      if (category) params.append("category", category);

      const res = await fetch(`/api/new?${params.toString()}`);
      const data: DMMItem[] = await res.json();
      if (!Array.isArray(data)) {
        setHasMore(false);
        return;
      }

      if (pageNum === 1) setArticles(data);
      else setArticles((prev) => [...prev, ...data]);
      setHasMore(data.length === limit);

      const comicArticles = data.filter((a) => a.floor === "comic");
      if (comicArticles.length > 0) {
        const comicImagesMap: Record<string, string[]> = {};
        await Promise.all(
          comicArticles.map(async (comic) => {
            try {
              const res = await fetch(
                `/api/dmm/image?floor=${comic.floor}&contentId=${comic.content_id}`
              );
              if (!res.ok) throw new Error("Supabase fetch failed");
              const json = await res.json();
              if (json?.images?.length > 0) {
                comicImagesMap[comic.content_id] = json.images;
              }
            } catch (err) {
              console.error("Failed to fetch comic preview:", err);
            }
          })
        );
        setComicImages((prev) => ({ ...prev, ...comicImagesMap }));
      }
    } catch (error) {
      console.error("Fetch error:", error);
      setHasMore(false);
    } finally {
      setLoading(false);
    }
  };

  const fetchDailyCounts = async () => {
    try {
      const res = await fetch("/api/new/daily-counts");
      const data = await res.json();
      if (Array.isArray(data)) setDailyCounts(data);
    } catch (e) {
      console.error("daily-counts error:", e);
    }
  };

  useEffect(() => {
    fetchDailyCounts();
    if (!skipInitialFetch) {
      fetchArticles(1);
    }
  }, []);

  useEffect(() => {
    if (!loaderRef.current || !hasMore || loading) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) setPage((p) => p + 1);
      },
      { threshold: 1.0 }
    );
    observer.observe(loaderRef.current);
    return () => observer.disconnect();
  }, [loaderRef, hasMore, loading]);

  useEffect(() => {
    if (page > 1) {
      fetchArticles(page, selectedPeriod ?? undefined, selectedCategory ?? undefined);
    }
  }, [page]);

  useEffect(() => {
    if (!filterInitialized.current) {
      filterInitialized.current = true;
      if (!selectedPeriod && !selectedCategory && initialArticles.length > 0) {
        return;
      }
    }
    setSkipInitialFetch(false);
    setPage(1);
    fetchArticles(1, selectedPeriod ?? undefined, selectedCategory ?? undefined);
  }, [selectedPeriod, selectedCategory]);

  useEffect(() => {
    const handleScroll = () => setShowPageTop(window.scrollY > 600);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: "smooth" });
  const getDetailPath = (floor: string, contentId: string) => `/${floor}/${contentId}`;

  const grouped: Record<string, DailyCount[]> = {};
  dailyCounts.forEach((d) => {
    const key = d.period ?? d.date;
    if (!key) return;
    const month = key.slice(0, 7);
    if (!grouped[month]) grouped[month] = [];
    grouped[month].push(d);
  });
  Object.keys(grouped).forEach((k) => {
    grouped[k].sort((a, b) => (a.date! < b.date! ? 1 : -1));
  });

  const toggleMonth = (month: string) => {
    setExpandedMonths((prev) =>
      prev.includes(month) ? prev.filter((m) => m !== month) : [...prev, month]
    );
  };

  const formatToMonthDay = (d: DailyCount): string => {
    const date = d.date ?? "";
    const period = d.period ?? "";
    if (date === period && period !== "") {
      const [, month] = period.split("-");
      return `${Number(month)}月`;
    }
    if (date.length === 10) {
      const parsed = new Date(date);
      if (!isNaN(parsed.getTime())) {
        return parsed.toLocaleDateString("ja-JP", { month: "long", day: "numeric" });
      }
    }
    return "";
  };

  const filterLabel =
    selectedPeriod || selectedCategory
      ? `（${[
          selectedPeriod,
          selectedCategory
            ? categoryOptions.find((c) => c.key === selectedCategory)?.label
            : "",
        ]
          .filter(Boolean)
          .join(" × ")}）`
      : "";

  const renderSidebarBody = (closeOnSelect: boolean) => (
    <div className="p-4">
      {showCategoryFilter && (
        <>
          <h3 className="font-semibold mb-2 text-neutral-100">📂 カテゴリ</h3>
          <ul className="space-y-1">
            {categoryOptions.map((cat) => (
              <li
                key={cat.key}
                onClick={() => {
                  if (!allowedFloors.includes(cat.key)) return;
                  setSelectedCategory(cat.key);
                  if (closeOnSelect) setSidebarOpen(false);
                }}
                className={`cursor-pointer rounded-md px-3 py-2 text-sm transition ${
                  selectedCategory === cat.key
                    ? "bg-site-primary/15 font-semibold text-site-accent ring-1 ring-site-primary/30"
                    : "text-neutral-300 hover:bg-neutral-800 hover:text-site-accent"
                }`}
              >
                {cat.label}
              </li>
            ))}
          </ul>
        </>
      )}

      <h3
        className={`font-semibold mb-2 text-neutral-100 ${showCategoryFilter ? "mt-5" : ""}`}
      >
        📅 投稿数一覧
      </h3>
      {Object.entries(grouped).map(([month, days]) => (
        <div key={month} className="mb-2">
          <button
            onClick={() => toggleMonth(month)}
            className="flex w-full items-center rounded-md px-3 py-2 text-left text-sm text-neutral-300 transition hover:bg-neutral-800 hover:text-site-accent"
          >
            {expandedMonths.includes(month) ? (
              <ChevronDown className="mr-1 h-4 w-4 shrink-0 text-neutral-400" />
            ) : (
              <ChevronRight className="mr-1 h-4 w-4 shrink-0 text-neutral-400" />
            )}
            <span className="font-medium text-neutral-200">{month}</span>
            <span className="ml-auto text-neutral-400">
              {days.reduce((sum, d) => sum + d.count, 0)}
            </span>
          </button>
          {expandedMonths.includes(month) && (
            <ul className="mt-1 space-y-0.5 border-l border-white/10 pl-4">
              {days.map((d) => {
                const dateStr = d.date ?? d.period;
                if (!dateStr || d.date === d.period) return null;
                return (
                  <li
                    key={dateStr}
                    onClick={() => {
                      setSelectedPeriod(dateStr);
                      if (closeOnSelect) setSidebarOpen(false);
                    }}
                    className={`flex cursor-pointer justify-between rounded-md px-3 py-1.5 text-sm transition ${
                      selectedPeriod === dateStr
                        ? "bg-site-primary/15 font-semibold text-site-accent ring-1 ring-site-primary/30"
                        : "text-neutral-400 hover:bg-neutral-800 hover:text-site-accent"
                    }`}
                  >
                    <span>{formatToMonthDay(d)}</span>
                    <span className="tabular-nums">{d.count}</span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      ))}
    </div>
  );

  return (
    <div className="relative mx-auto flex max-w-7xl flex-col gap-8 p-4 md:flex-row md:items-start">
      {/*
        デスクトップ専用: 通常フローの右帯。
        追従は globals.css の .filter-sidebar-desktop（md:sticky は CSS に出ないことがある）。
      */}
      <aside
        data-testid="new-sidebar-desktop"
        className="filter-sidebar-desktop sticky top-24 order-2 hidden w-64 shrink-0 self-start overflow-y-auto rounded-xl border border-white/10 bg-site-surface text-neutral-200 md:block"
        style={{ maxHeight: "calc(100vh - 8rem)", top: "6rem" }}
      >
        {renderSidebarBody(false)}
      </aside>

      <div className="order-1 min-w-0 flex-1 space-y-4">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-neutral-100">
            🆕 新着記事一覧{filterLabel}
          </h2>

          {(selectedPeriod || selectedCategory) && (
            <button
              onClick={() => {
                setSelectedPeriod(null);
                setSelectedCategory(null);
              }}
              className="flex items-center text-sm text-neutral-300 hover:text-sky-400"
            >
              <XCircle className="mr-1 h-4 w-4" /> フィルタ解除
            </button>
          )}

          <button
            className="fixed top-25 right-6 z-50 rounded-full bg-blue-600 p-3 text-white shadow-lg transition-all hover:bg-blue-700 md:hidden"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            aria-label="サイドバーを開く"
          >
            <Menu className="h-6 w-6" />
          </button>
        </div>

        {articles.map((article) => (
          <article key={article.content_id} className="elev-1 overflow-hidden pb-4">
            <AccessLogger accessType="display" screenId="New" itemId={article.content_id} />
            <div className="elev-2 m-4 space-y-2 rounded-lg p-4">
              <Link
                href={getDetailPath(article.floor, article.content_id)}
                className="block transition hover:opacity-90"
              >
                <h3 className="text-xl font-semibold text-neutral-100 hover:text-site-accent">
                  {article.title}
                </h3>
              </Link>
              <p className="text-sm text-neutral-400">
                {new Date(article.created_at).toLocaleDateString()}
              </p>
              <p className="line-clamp-3 text-neutral-300">{article.auto_comment}</p>
            </div>

            {article.sample_movie_url &&
              (article.floor === "videoa" || article.floor === "videoc") && (
                <div className="relative mx-4 mt-3 w-[calc(100%-2rem)] max-w-xl overflow-hidden rounded-md border border-white/10">
                  <div className="relative aspect-video w-full overflow-hidden">
                    <iframe
                      src={article.sample_movie_url}
                      title={`${article.title} サンプル動画`}
                      className="absolute inset-x-0 top-0 h-[calc(100%+18px)] w-full border-0"
                      scrolling="no"
                      allow="autoplay; fullscreen"
                      allowFullScreen
                      sandbox="allow-scripts allow-same-origin allow-popups"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                </div>
              )}

            {article.sample_images?.map((src, idx) => (
              <Image
                key={`sample-${idx}`}
                src={src ?? getBrandPlaceholderPath()}
                alt={article.title}
                width={384}
                height={192}
                className="ml-4 mt-2 rounded-md border object-cover"
                priority={false}
              />
            ))}

            {(comicImages[article.content_id] ?? []).length > 0 ? (
              (comicImages[article.content_id] ?? []).map((src, idx) => (
                <Image
                  key={`comic-sample-${idx}`}
                  src={src ?? getBrandPlaceholderPath()}
                  alt={article.title}
                  width={384}
                  height={192}
                  className="ml-4 mt-2 items-center rounded-md border-2 object-cover shadow-2xs"
                  priority={false}
                />
              ))
            ) : article.floor === "comic" ? (
              <p className="ml-4 mt-2 text-neutral-500">立ち読み画像を読み込み中...</p>
            ) : null}

            <div className="px-4">
              <Link
                href={getDetailPath(article.floor, article.content_id)}
                className="elev-3 mt-4 block p-4 text-center font-medium text-sky-400 transition hover:text-sky-300"
              >
                無料でもっと見る
              </Link>
              <FanzaButton
                url={article.affiliate_url}
                title={article.title}
                contentId={article.content_id}
                screenId="New"
              />
            </div>
          </article>
        ))}

        <div ref={loaderRef} className="flex h-16 items-center justify-center">
          {loading ? (
            <p className="text-neutral-400">読み込み中...</p>
          ) : !hasMore ? (
            <p className="text-neutral-500">すべての記事を表示しました。</p>
          ) : null}
        </div>
      </div>

      {/* モバイル専用: fixed ドロワー（デスクトップでは非表示） */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 md:hidden"
          data-testid="new-sidebar-backdrop"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      <aside
        data-testid="new-sidebar-mobile"
        className={`fixed top-0 left-0 z-50 h-full w-64 overflow-y-auto border-r border-white/10 bg-site-surface text-neutral-200 shadow-lg shadow-black/40 transition-transform duration-300 md:hidden ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex justify-end p-2">
          <button
            onClick={() => setSidebarOpen(false)}
            className="rounded-md p-2 text-neutral-300 hover:bg-neutral-800 hover:text-neutral-100"
            aria-label="サイドバーを閉じる"
          >
            <XCircle className="h-6 w-6" />
          </button>
        </div>
        {renderSidebarBody(true)}
      </aside>

      {showPageTop && (
        <button
          onClick={scrollToTop}
          className="fixed right-6 bottom-10 rounded-full bg-blue-600 p-3 text-white shadow-lg transition-all hover:bg-blue-700"
          aria-label="ページトップへ戻る"
        >
          <ArrowUpCircle className="h-6 w-6" />
        </button>
      )}
    </div>
  );
}
