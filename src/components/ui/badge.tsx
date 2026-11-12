// components/ui/Badge.tsx
import React from "react";
import clsx from "clsx";

type BadgeVariant =
  | "default"
  | "secondary"
  | "destructive"
  | "outline"
  | "genre"
  | "maker"
  | "actress"
  | "series"
  | "meta";

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

/** L3 チップ — ジャンル・メーカー等のラベル（elev-3 ベース + 色相アクセント） */
const variantStyles: Record<BadgeVariant, string> = {
  default: "bg-blue-600 text-white border border-transparent",
  secondary: "bg-neutral-700 text-neutral-100 border border-white/15",
  destructive: "bg-red-600 text-white border border-transparent",
  outline:
    "border border-white/25 bg-neutral-700 text-neutral-100 shadow-sm shadow-black/20",
  genre:
    "border border-sky-500/50 bg-sky-500/15 text-sky-200 shadow-sm shadow-black/20",
  maker:
    "border border-violet-500/50 bg-violet-500/15 text-violet-200 shadow-sm shadow-black/20",
  actress:
    "border border-site-primary/50 bg-site-primary/15 text-site-accent shadow-sm shadow-black/20",
  series:
    "border border-amber-500/50 bg-amber-500/15 text-amber-200 shadow-sm shadow-black/20",
  meta: "border border-white/20 bg-neutral-700 text-neutral-100 shadow-sm shadow-black/20",
};

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = "default",
  className,
  ...props
}) => {
  return (
    <span
      className={clsx(
        "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold",
        variantStyles[variant],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
};
