"use client";

import { useEffect } from "react";

function injectClarityScript(projectId: string): void {
  const src = `https://www.clarity.ms/tag/${encodeURIComponent(projectId)}`;
  if (document.querySelector(`script[src="${src}"]`)) return;

  const w = window as Window & {
    clarity?: ((...args: unknown[]) => void) & { q?: unknown[][] };
  };
  w.clarity =
    w.clarity ||
    function (...args: unknown[]) {
      (w.clarity!.q = w.clarity!.q || []).push(args);
    };

  const script = document.createElement("script");
  script.async = true;
  script.src = src;
  document.head.appendChild(script);
}

/**
 * clarity.ms は初回描画に影響し得るため、操作またはアイドル後に注入する。
 */
export default function DeferredClarityLoader({ projectId }: { projectId: string }) {
  useEffect(() => {
    if (!projectId) return;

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
      injectClarityScript(projectId);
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
  }, [projectId]);

  return null;
}
