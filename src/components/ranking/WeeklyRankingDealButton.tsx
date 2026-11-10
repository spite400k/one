"use client";

import { trackAffiliateClick } from "@/lib/gtag";
import { sendAccessLog } from "@/lib/sendAccessLog";

type Props = {
  url: string;
  title: string;
  contentId: string;
  className?: string;
  children: React.ReactNode;
};

export default function WeeklyRankingDealButton({
  url,
  title,
  contentId,
  className,
  children,
}: Props) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      onClick={() => {
        sendAccessLog({
          accessType: "button_click",
          screenId: "WeeklyRankingAffiliate",
          itemId: contentId,
        });
        trackAffiliateClick(title, contentId);
      }}
    >
      {children}
    </a>
  );
}
