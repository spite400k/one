"use client";

import dynamic from "next/dynamic";
import type { AccessLogParams } from "@/lib/sendAccessLog";

const AccessLogger = dynamic(() => import("./AccessLogger"), {
  ssr: false,
});

type Props = AccessLogParams;

/**
 * Server の page からは dynamic(ssr:false) が使えないため、
 * クライアント境界で遅延読み込みする。
 */
export default function AccessLoggerDeferred(props: Props) {
  return <AccessLogger {...props} />;
}
