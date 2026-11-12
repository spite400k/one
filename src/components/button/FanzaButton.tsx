"use client";
import { trackAffiliateClick } from "@/lib/gtag";
import { sendAccessLog } from "@/lib/sendAccessLog";
import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";

interface FanzaButtonProps {
  url: string;
  title: string;
  contentId?: string;
  /** 設置場所の screen_id（未指定時は FanzaButton） */
  screenId?: string;
}

export default function FanzaButton({
  url,
  title,
  contentId,
  screenId = "FanzaButton",
}: FanzaButtonProps) {
  const handleClick = () => {
    sendAccessLog({
      accessType: "button_click",
      screenId,
      itemId: contentId ?? "none",
    });
  };
  
  return (
    <div className="my-3 text-center">
      <motion.a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-3 bg-site-primary text-white px-6 py-2 rounded-lg shadow-lg hover:bg-site-primary-hover relative overflow-hidden"
        whileHover={{
          scale: 1.05,
          boxShadow: "0 0 15px color-mix(in srgb, var(--site-primary) 55%, transparent)",
        }}
        transition={{ type: "spring", stiffness: 300, damping: 10 }}
        onClick={() => { handleClick(); trackAffiliateClick(title, contentId); }}
      >
        {/* 左の星 */}
        <motion.span
          initial={{ rotate: 0, scale: 1 }}
          whileHover={{ rotate: -20, scale: 1.3 }}
          transition={{ type: "spring", stiffness: 200 }}
        >
          <Sparkles className="w-5 h-5 text-yellow-300 drop-shadow" />
        </motion.span>

        FANZA公式で見る

        {/* 右の星 */}
        <motion.span
          initial={{ rotate: 0, scale: 1 }}
          whileHover={{ rotate: 20, scale: 1.3 }}
          transition={{ type: "spring", stiffness: 200 }}
        >
          <Sparkles className="w-5 h-5 text-yellow-300 drop-shadow" />
        </motion.span>
      </motion.a>
    </div>
  );
}
