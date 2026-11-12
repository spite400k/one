"use client";
import { trackAffiliateClick } from "@/lib/gtag";
import { sendAccessLog } from "@/lib/sendAccessLog";
import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";

interface TachiyomiButtonProps {
  url: string;
  title: string;
  contentId?: string;
}

export default function TachiyomiButton({ url, title, contentId }: TachiyomiButtonProps) {
  const handleClick = () => {
    sendAccessLog({
      accessType: "button_click",
      screenId: "TachiyomiButton",
      itemId: contentId ?? "none",
    });

    // 本来の処理
    console.log("Button clicked");
  };
  return (
    <div className="mt-6 text-center">
      <motion.a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-3 bg-site-primary text-white px-6 py-2 rounded-lg shadow-lg hover:bg-site-primary-hover relative overflow-hidden"
        whileHover={{
          scale: 1.05,
          boxShadow: "0 0 15px rgba(255,192,203,0.7)",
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

        無料で試し読み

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
