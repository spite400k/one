"use client";

import { useEffect, useState } from "react";
import Script from "next/script";

interface TwitterTimelineProps {
  x_account: string | null;
}

export default function TwitterTimeline({ x_account }: TwitterTimelineProps) {
  const [shouldRender, setShouldRender] = useState(false);

  useEffect(() => {
    // 本番環境かつ x_account がある場合のみ表示
    const nodeEnv = process.env["NODE_ENV"];
    if (nodeEnv === "production" && x_account) {
      // 少し遅延させると Rate Limit 回避しやすい
      const timer = setTimeout(() => setShouldRender(true), 1000);
      return () => clearTimeout(timer);
    }
  }, [x_account]);

  if (!shouldRender || !x_account) return null;

  const twitterUrl = `https://twitter.com/${x_account}?ref_src=twsrc%5Etfw`;

  return (
    <div className="mt-6">
      <a
        className="twitter-timeline"
        data-lang="ja"
        data-height="400"
        data-tweet-limit="3"
        href={twitterUrl}
      >
        Posts by <span className="text-blue-500">@{x_account}</span>
      </a>

      <Script
        src="https://platform.twitter.com/widgets.js"
        strategy="lazyOnload"
        charSet="utf-8"
      />
    </div>
  );
}
