"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { DMMItem } from "@/types/dmm";
import type { DmmAiReviewSummaries } from "./aiReviewTypes";
import { trackAffiliateClick } from "@/lib/gtag";

type ItemDetailContextValue = {
  item: DMMItem;
  aiReview: DmmAiReviewSummaries | null;
  handleFreeSample: () => void;
};

const ItemDetailContext = createContext<ItemDetailContextValue | null>(null);

export function useItemDetailContext(): ItemDetailContextValue {
  const value = useContext(ItemDetailContext);
  if (!value) {
    throw new Error("useItemDetailContext must be used within ItemDetailStateProvider");
  }
  return value;
}

function scheduleIdleTask(task: () => void) {
  const idleGlobal = globalThis as typeof globalThis & {
    requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
    cancelIdleCallback?: (id: number) => void;
  };

  if (typeof idleGlobal.requestIdleCallback === "function") {
    const idleId = idleGlobal.requestIdleCallback(task, { timeout: 1200 });
    return () => idleGlobal.cancelIdleCallback?.(idleId);
  }

  const timeoutId = setTimeout(task, 200);
  return () => clearTimeout(timeoutId);
}

type ProviderProps = {
  item: DMMItem;
  initialAiReview: DmmAiReviewSummaries | null;
  children: ReactNode;
};

export function ItemDetailStateProvider({
  item,
  initialAiReview,
  children,
}: ProviderProps) {
  const [aiReview, setAiReview] = useState<DmmAiReviewSummaries | null>(initialAiReview);

  const scrollToHero = useCallback(() => {
    document
      .getElementById("item-hero-media")
      ?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, []);

  const scrollToGallery = useCallback(() => {
    document
      .getElementById("item-sample-gallery")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  const handleFreeSample = useCallback(() => {
    if (item.sample_movie_url) {
      scrollToHero();
    } else if (item.tachiyomi_affiliate_url) {
      trackAffiliateClick(item.title, item.content_id);
      window.open(item.tachiyomi_affiliate_url, "_blank", "noopener,noreferrer");
    } else {
      scrollToGallery();
    }
  }, [
    item.sample_movie_url,
    item.tachiyomi_affiliate_url,
    item.title,
    item.content_id,
    scrollToHero,
    scrollToGallery,
  ]);

  useEffect(() => {
    if (initialAiReview) return;

    setAiReview(null);
    const controller = new AbortController();

    const fetchAiReview = async () => {
      try {
        const res = await fetch(`/api/ai-review/${item.content_id}`, {
          signal: controller.signal,
        });
        if (!res.ok) return;
        const data = (await res.json()) as DmmAiReviewSummaries;
        setAiReview(data);
      } catch (err) {
        if ((err as Error).name === "AbortError") return;
        console.error("AIレビュー取得失敗", err);
      }
    };

    const cancelIdleTask = scheduleIdleTask(fetchAiReview);
    return () => {
      cancelIdleTask();
      controller.abort();
    };
  }, [item.content_id, initialAiReview]);

  const value = useMemo(
    () => ({ item, aiReview, handleFreeSample }),
    [item, aiReview, handleFreeSample],
  );

  return (
    <ItemDetailContext.Provider value={value}>{children}</ItemDetailContext.Provider>
  );
}
