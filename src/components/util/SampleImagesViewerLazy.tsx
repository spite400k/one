"use client";

import dynamic from "next/dynamic";
import type { SampleImagesViewerProps } from "./SampleImagesViewer";

const SampleImagesViewerDynamic = dynamic(
  () => import("./SampleImagesViewer"),
  {
    loading: () => (
      <div
        className="min-h-[140px] w-full rounded-lg bg-muted/30 animate-pulse"
        aria-hidden
      />
    ),
    ssr: false,
  }
);

/**
 * ギャラリーは重い（swipeable + 画像 API）。初期バンドルと LCP から外す。
 */
export default function SampleImagesViewerLazy(props: SampleImagesViewerProps) {
  return <SampleImagesViewerDynamic {...props} />;
}
