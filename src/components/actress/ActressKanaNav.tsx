"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { KANA_ROWS } from "@/lib/actress/kana";
import { cn } from "@/lib/utils";

type Props = {
  className?: string;
};

export default function ActressKanaNav({ className }: Props) {
  const pathname = usePathname();
  const activeSlug = pathname?.startsWith("/actress/kana/")
    ? pathname.split("/").pop()
    : null;

  return (
    <nav
      aria-label="50音で女優を探す"
      className={cn("mb-6", className)}
    >
      <p className="mb-2 text-xs font-medium text-neutral-400">50音で探す</p>
      <div className="flex flex-wrap gap-2">
        {KANA_ROWS.map((row) => {
          const href = `/actress/kana/${row.slug}`;
          const isActive = activeSlug === row.slug;

          return (
            <Link
              key={row.slug}
              href={href}
              className={cn(
                "min-w-[2.5rem] rounded-lg border px-3 py-1.5 text-center text-sm font-semibold transition",
                isActive
                  ? "border-site-primary bg-site-primary/20 text-site-accent"
                  : "border-white/10 bg-neutral-900/60 text-neutral-200 hover:border-site-primary/40 hover:text-site-accent",
              )}
            >
              {row.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
