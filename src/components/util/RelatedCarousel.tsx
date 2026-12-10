"use client";
import { getBrandPlaceholderPath } from "@/lib/brandImages";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { DMMItem } from "@/types/dmm";
import { productDiscoveryRel } from "@/lib/seo/indexingPolicy";

interface RelatedCarouselProps {
  type: "actress" | "series" | "genre" | "maker" | "label";
  /** 文字列・配列・JSON文字列・{name}[] など DB 由来の形を許容 */
  value: unknown;
  excludeId: string;
  title?: string;
  floor: string;
  /** 女優カルーセル見出しからプロフィールへリンクする場合 */
  actressProfileId?: number;
}

type LabelKeyword = { displayLabel: string; apiKeyword: string };

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null;
}

/** 見出し表示・API の ilike 用に先頭の人名（や文字列）へ正規化 */
export function normalizeRelatedLabelAndKeyword(
  type: RelatedCarouselProps["type"],
  value: unknown
): LabelKeyword {
  const empty = { displayLabel: "", apiKeyword: "" };

  if (value == null || value === "") return empty;

  /** JSON 文字列 or 配列の先頭から { name } や人名文字列まで一歩展開 */
  const peelJsonLayer = (raw: unknown): unknown => {
    if (typeof raw === "string") {
      const t = raw.trim();
      if (!t.startsWith("[") && !t.startsWith("{")) return raw;
      try {
        const parsed = JSON.parse(t) as unknown;
        if (Array.isArray(parsed) && parsed.length > 0) return parsed[0];
        if (isRecord(parsed)) return parsed;
      } catch {
        // 不正 JSON は raw のまま後段へ
      }
      return raw;
    }
    return raw;
  };

  const firstFromArrayLike = (raw: unknown): unknown => {
    if (Array.isArray(raw) && raw.length > 0) {
      let el = raw[0];
      el = peelJsonLayer(el);
      return el;
    }
    return peelJsonLayer(raw);
  };

  const toStrings = (entry: unknown): LabelKeyword => {
    if (entry == null) return empty;
    if (isRecord(entry) && typeof entry.name === "string") {
      const name = entry.name.trim();
      return { displayLabel: name, apiKeyword: name };
    }
    // まだ JSON 文字列が残っている（二重エンコード等）
    if (typeof entry === "string") {
      const peeled = peelJsonLayer(entry);
      if (peeled !== entry) return toStrings(peeled);
    }
    const s = String(entry).trim();
    return { displayLabel: s, apiKeyword: s };
  };

  if (type === "actress") {
    return toStrings(firstFromArrayLike(value));
  }

  const entry = firstFromArrayLike(value);
  return toStrings(entry);
}

export default function RelatedCarousel({
  type,
  value,
  excludeId,
  title,
  floor,
  actressProfileId,
}: RelatedCarouselProps) {
  const [related, setRelated] = useState<DMMItem[]>([]);
  const [loading, setLoading] = useState(true);

  const { displayLabel, apiKeyword } = useMemo(
    () => normalizeRelatedLabelAndKeyword(type, value),
    [type, value]
  );
  useEffect(() => {
    if (!apiKeyword) return;
    const fetchRelated = async () => {
      try {
        const params = new URLSearchParams({
          type,
          value: apiKeyword,
          excludeId,
          floor,
        });
        const res = await fetch(`/api/works/related?${params.toString()}`);
        const json = await res.json();
        setRelated(json.data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchRelated();
  }, [type, apiKeyword, excludeId, floor]);

  if (loading) return <div className="text-center py-6">読み込み中...</div>;
  if (!related.length) return null;

  return (
    <div className="mt-8">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold">
          {title ||
            (type === "actress" ? (
              <>
                {actressProfileId ? (
                  <Link
                    href={`/actress/${actressProfileId}`}
                    className="text-site-accent hover:underline"
                  >
                    {displayLabel}
                  </Link>
                ) : (
                  displayLabel
                )}
                {" さんの他の出演作"}
              </>
            ) : type === "series" ? (
              `${displayLabel} シリーズの作品`
            ) : type === "maker" ? (
              `${displayLabel} メーカーの作品`
            ) : type === "label" ? (
              `${displayLabel} レーベルの作品`
            ) : (
              `${displayLabel} ジャンルの作品`
            ))}
        </h2>
        {type === "actress" && actressProfileId ? (
          <Link
            href={`/actress/${actressProfileId}`}
            className="text-sm text-site-accent hover:underline"
          >
            プロフィールを見る →
          </Link>
        ) : null}
      </div>

      <div className="flex overflow-x-auto space-x-4 pb-2 scrollbar-hide">
        {related.map((item) => (
          <Link
            href={`/${item.floor}/${item.content_id}`}
            key={item.content_id}
            rel={productDiscoveryRel(item)}
            className="min-w-[140px] flex-shrink-0 hover:opacity-80 transition"
          >
            <div className="relative w-[140px] h-[200px] rounded-lg overflow-hidden bg-site-hover">
              <Image
                src={item.image_large_url || getBrandPlaceholderPath()}
                alt={item.title}
                fill
                className="object-cover"
                sizes="140px"
              />
            </div>
            {/* ▼ 2行固定で折り返し・省略 */}
            <p className="mt-1 w-[140px] text-sm text-site-fg leading-snug break-words line-clamp-2">
              {item.title}
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}
