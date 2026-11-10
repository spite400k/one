"use client";

import { useEffect, useState } from "react";
import { Heart } from "lucide-react";
import { motion } from "framer-motion";
interface Props {
  contentId: string;
  initialLiked: boolean;
  initialCount: number;
}

export default function LikeIconButton({
  contentId,
  initialLiked,
  initialCount,
}: Props) {

  const [liked, setLiked] = useState(initialLiked);
  const [count, setCount] = useState(initialCount);
  const [loading, setLoading] = useState(false);

  // ② 数秒後に1回だけ揺れる
  const [wiggle, setWiggle] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setWiggle(true), 2000);
    return () => clearTimeout(timer);
  }, []);

  const toggleLike = async () => {
    if (loading) return;
    setLoading(true);

    try {
      if (!liked) {
        await fetch("/api/like/add", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ contentId }),
        });
        setCount((c) => c + 1);
        setLiked(true);
      } else {
        await fetch("/api/like/delete", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ contentId }),
        });
        setCount((c) => Math.max(0, c - 1));
        setLiked(false);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.button
      onClick={toggleLike}
      disabled={loading}
      className="flex items-center gap-2 my-3"
      // ③ スクロールで軽くバウンド
      initial={{ y: 10, opacity: 0 }}
      whileInView={{ y: 0, opacity: 1 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
    >
      {/* ハートアイコンアニメ全部 */}
      <motion.div
        // ④ ホバー時にキュッと拡大
        whileHover={{ scale: 1.5 }}

        // ② 数秒後に1回だけ揺れる
        animate={
          wiggle
            ? { rotate: [-5, 5] } // ← 2フレームに減らす
            : liked
            ? { scale: [1, 1.3] } // ここも2つに
            : {}
        }
        transition={{
          duration: wiggle ? 0.5 : 0.4,
          type: "spring",
          stiffness: 300,
          damping: 12,
        }}
      >
        <Heart
          size={24}
          className={`cursor-pointer hover:fill-red-100 hover:stroke-red-100 ${
            liked ? "fill-red-500 stroke-red-500 hover:fill-red-500 hover:stroke-red-500"  : "stroke-neutral-500"
          }`}
        />
      </motion.div>

      {/* ⑧ 数字がぴょん！ */}
      <motion.span
        key={count} // 数字が変わるたびにアニメ起動
        initial={{ scale: 0.7, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 12 }}
        className="text-sm text-neutral-300"
      >
        {count} いいね！
      </motion.span>
    </motion.button>
  );
}
