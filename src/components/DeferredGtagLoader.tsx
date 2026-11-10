"use client";

import { useEffect } from "react";

/**
 * gtag/js は DOM 測定で強制リフローを起こし得るため、初回ペイント後まで遅延する。
 * インラインの dataLayer/gtag は layout で先行済みなので計測キューは維持される。
 */
export default function DeferredGtagLoader({ gaId }: { gaId: string }) {
  useEffect(() => {
    if (!gaId) return;

    const src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`;
    if (document.querySelector(`script[src="${src}"]`)) return;

    let done = false;
    let idleViaRic = false;
    let idleHandle: number | undefined;

    const clearIdle = () => {
      if (idleHandle === undefined) return;
      if (idleViaRic && typeof window.cancelIdleCallback === "function") {
        window.cancelIdleCallback(idleHandle);
      } else {
        window.clearTimeout(idleHandle);
      }
      idleHandle = undefined;
    };

    const inject = () => {
      if (done) return;
      done = true;
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointerdown", onPointer);
      clearIdle();
      if (document.querySelector(`script[src="${src}"]`)) return;
      const s = document.createElement("script");
      s.async = true;
      s.src = src;
      document.head.appendChild(s);
    };

    const onScroll = () => inject();
    const onPointer = () => inject();

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointerdown", onPointer, { passive: true });

    if (typeof window.requestIdleCallback === "function") {
      idleViaRic = true;
      idleHandle = window.requestIdleCallback(() => inject(), { timeout: 12_000 });
    } else {
      idleViaRic = false;
      idleHandle = window.setTimeout(() => inject(), 10_000);
    }

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointerdown", onPointer);
      clearIdle();
    };
  }, [gaId]);

  return null;
}
