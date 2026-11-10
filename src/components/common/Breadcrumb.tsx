"use client";

import React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export type BreadcrumbItem = {
  label: string;
  href?: string;
};

type BreadcrumbSegment = {
  item: BreadcrumbItem;
  mobileHidden?: boolean;
  mobileOnly?: boolean;
  isLast: boolean;
};

export function buildBreadcrumbSegments(items: BreadcrumbItem[]): BreadcrumbSegment[] {
  if (items.length === 0) return [];
  if (items.length === 1) {
    return [{ item: items[0], isLast: true }];
  }

  const shouldCollapseMiddle = items.length > 3;
  const segments: BreadcrumbSegment[] = [{ item: items[0], isLast: false }];

  if (shouldCollapseMiddle) {
    for (const item of items.slice(1, -1)) {
      segments.push({ item, mobileHidden: true, isLast: false });
    }
    segments.push({ item: { label: "…" }, mobileOnly: true, isLast: false });
  } else {
    for (const item of items.slice(1, -1)) {
      segments.push({ item, isLast: false });
    }
  }

  segments.push({ item: items[items.length - 1], isLast: true });
  return segments;
}

function BreadcrumbLabel({ item, isLast }: { item: BreadcrumbItem; isLast: boolean }) {
  const className = cn(
    isLast ? "block min-w-0 truncate text-neutral-300" : "shrink-0 whitespace-nowrap",
    item.href && item.label !== "…" && "text-sky-400 hover:text-sky-300 hover:underline",
    item.label === "…" && "text-neutral-500",
  );

  if (item.href && item.label !== "…") {
    return (
      <Link href={item.href} className={className} title={item.label}>
        {item.label}
      </Link>
    );
  }

  return (
    <span className={className} title={item.label !== "…" ? item.label : undefined} aria-hidden={item.label === "…" ? true : undefined}>
      {item.label}
    </span>
  );
}

export default function Breadcrumb({ items }: { items: BreadcrumbItem[] }) {
  const segments = buildBreadcrumbSegments(items);

  return (
    <nav aria-label="Breadcrumb" className="mb-2 min-w-0 text-sm text-neutral-400">
      <ol className="flex min-w-0 items-center gap-x-1">
        {segments.map((segment, idx) => {
          const showSeparator = idx < segments.length - 1;

          return (
            <li
              key={`${segment.item.label}-${segment.item.href ?? "current"}-${idx}`}
              className={cn(
                "flex min-w-0 items-center",
                segment.isLast && "min-w-0 flex-1 overflow-hidden",
                segment.mobileHidden && "hidden sm:flex",
                segment.mobileOnly && "flex sm:hidden",
              )}
            >
              <BreadcrumbLabel item={segment.item} isLast={segment.isLast} />
              {showSeparator && <span className="mx-1 shrink-0 text-neutral-600">/</span>}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
