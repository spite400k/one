"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";

type Props = {
  children: ReactNode;
  className?: string;
  innerClassName?: string;
  ariaLabel?: string;
};

/** 横スクロール棚。PCではホイール操作とスクロールバーに対応 */
export default function HorizontalScrollRow({
  children,
  className,
  innerClassName,
  ariaLabel,
}: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const onWheel = (e: WheelEvent) => {
      if (el.scrollWidth <= el.clientWidth + 1) return;

      const delta =
        Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (delta === 0) return;

      const atStart = el.scrollLeft <= 0;
      const atEnd = el.scrollLeft >= el.scrollWidth - el.clientWidth - 1;
      if ((delta < 0 && atStart) || (delta > 0 && atEnd)) return;

      e.preventDefault();
      el.scrollLeft += delta;
    };

    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  return (
    <div
      ref={ref}
      aria-label={ariaLabel}
      tabIndex={0}
      className={cn(
        "horizontal-scroll-row w-full min-w-0 max-w-full overflow-x-auto overscroll-x-contain scroll-smooth scroll-px-4 pb-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-site-primary/40",
        className,
      )}
    >
      <div className={cn("flex w-max snap-x snap-mandatory gap-3", innerClassName)}>
        {children}
      </div>
    </div>
  );
}
