"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, Suspense } from "react";
import { pageview } from "@/lib/gtag";

// 内部ロジック部分を分離（Suspense内でレンダリング）
function GAProviderContent() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    const url =
      pathname + (searchParams.toString() ? `?${searchParams.toString()}` : "");
    if (url) {
      pageview(url);
    }
  }, [pathname, searchParams]);

  return null;
}

// Suspenseで囲んでエラーを防止
export default function GAProvider() {
  return (
    <Suspense fallback={null}>
      <GAProviderContent />
    </Suspense>
  );
}
