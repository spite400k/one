"use client";
import Image from "next/image";
import Link from "next/link";

interface WorkCardProps {
  contentId: string;
  title: string;
  imageUrl: string;
  price?: number;
}

export function WorkCard({ contentId, title, imageUrl, price }: WorkCardProps) {
  return (
    <Link
      href={`/works/${contentId}`}
      className="block rounded-lg overflow-hidden border border-white/10 bg-neutral-900 hover:shadow-lg transition"
    >
      <Image
        src={imageUrl}
        alt={title}
        width={300}
        height={400}
        className="w-full object-cover"
      />
      <div className="p-2">
        <h3 className="text-sm font-semibold line-clamp-2">{title}</h3>
        {price && <p className="text-xs text-neutral-400 mt-1">¥{price.toLocaleString()}</p>}
      </div>
    </Link>
  );
}
