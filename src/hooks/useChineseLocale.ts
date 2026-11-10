"use client";

import { useEffect, useState } from "react";
import { detectInternationalAudience } from "@/lib/internationalAffiliate";

/** マウント後に言語または国コード（CN/HK/MO/TW）で中国語圏ユーザーを判定 */
export function useChineseLocale(): boolean {
  const [isChinese, setIsChinese] = useState(false);

  useEffect(() => {
    setIsChinese(detectInternationalAudience().isTarget);
  }, []);

  return isChinese;
}
