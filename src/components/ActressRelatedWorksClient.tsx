"use client";
import { getBrandPlaceholderPath } from "@/lib/brandImages";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";

interface ActorWork {
  id: string;
  title: string;
  image_large_url: string;
  image_small_url: string;
  content_id: string;
  service: string;
  floor: string;
}

interface Props {
  actorId: string;
}

export default function ActressRelatedWorksClient({ actorId }: Props) {
  const [works, setWorks] = useState<ActorWork[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);

    fetch(`/api/works/actor?actor_id=${encodeURIComponent(actorId)}`)
      .then(async (res) => {
        if (!res.ok) throw new Error("作品情報の取得に失敗しました。");
        const data = await res.json();
        if (!Array.isArray(data)) throw new Error("作品情報の取得に失敗しました。");
        return data as ActorWork[];
      })
      .then(setWorks)
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, [actorId]);

  if (loading) {
    return <p className="mt-2 text-site-muted">作品情報を読み込み中…</p>;
  }
  if (error) {
    return <p className="mt-2 text-site-accent">{error}</p>;
  }
  if (!works.length) {
    return <p className="mt-2 text-site-muted">作品情報が見つかりません。</p>;
  }

  return (
    <section className="grid grid-cols gap-3 sm:grid-cols-4 md:grid-cols-6">
      {works.map((work) => (
        <Link
          href={`/${work.floor}/${work.content_id}`}
          key={work.id}
          className="group"
        >
          <div className="rounded-lg bg-site-surface ring-1 ring-site-border p-1 shadow transition-shadow hover:shadow-lg">
            <div className="relative h-32 w-full overflow-hidden rounded-lg md:h-36">
              <Image
                src={
                  work.image_small_url ||
                  work.image_large_url ||
                  getBrandPlaceholderPath()
                }
                alt={work.title}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100px, (max-width: 1024px) 125px, 150px"
              />
            </div>
            <p className="mt-1 line-clamp-2 text-center text-sm transition-colors group-hover:text-site-accent">
              {work.title}
            </p>
          </div>
        </Link>
      ))}
    </section>
  );
}
