"use client";

import Link from "next/link";
import { useChineseLocale } from "@/hooks/useChineseLocale";
import {
  buildPlayAsiaGiftCardUrl,
  buildZenMarketPortalUrl,
} from "@/lib/internationalAffiliate";

/**
 * 全ページ共通の軽量バナー（海外ユーザ向け一般案内）。
 * 他社アフィリエイト収益化は行わない（DMMウェブサービス利用規約対応）。
 */
export default function InternationalUserBanner() {
  const isChinese = useChineseLocale();

  if (!isChinese) return null;

  const zenUrl = buildZenMarketPortalUrl();
  const playAsiaUrl = buildPlayAsiaGiftCardUrl("general");

  return (
    <aside
      className="mb-4 rounded-xl border border-sky-500/30 bg-sky-500/10 px-4 py-3 text-sm text-neutral-200"
      role="note"
    >
      <p className="font-semibold text-sky-300">
        🌏 海外用户提示 · 日本作品购买指南
      </p>
      <p className="mt-1 text-xs text-neutral-300 leading-relaxed">
        本站商品页仅提供 FANZA / DMM 官方购买链接。若需了解日本代购或日区点卡的一般流程，可参考下列公开站点（非本站联盟广告）。
      </p>
      <div className="mt-2 flex flex-wrap gap-2 text-xs font-medium">
        <Link
          href={zenUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-lg bg-sky-600 px-3 py-1.5 text-white hover:bg-sky-700"
        >
          ZenMarket 官网
        </Link>
        <Link
          href={playAsiaUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-lg border border-amber-500/40 bg-neutral-900 px-3 py-1.5 text-amber-300 hover:bg-amber-500/10"
        >
          Play-Asia 日区点卡
        </Link>
        <Link
          href="/guide/international-purchase"
          className="rounded-lg border border-sky-500/40 bg-neutral-900 px-3 py-1.5 text-sky-300 hover:bg-sky-500/10"
        >
          新手指南
        </Link>
      </div>
    </aside>
  );
}
