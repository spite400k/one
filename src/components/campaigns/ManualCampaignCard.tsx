import Image from "next/image";
import type { ManualCampaignRow } from "@/lib/manualCampaigns";
import { isValidFanzaUrl } from "@/lib/apiValidation";

type Props = {
  campaign: ManualCampaignRow;
};

export default function ManualCampaignCard({ campaign: c }: Props) {
  if (!isValidFanzaUrl(c.feature_url)) {
    return null;
  }

  return (
    <a
      href={c.feature_url}
      target="_blank"
      rel="noopener noreferrer"
      className="elev-1 group flex flex-col overflow-hidden transition hover:-translate-y-1 hover:shadow-xl hover:ring-site-primary/30"
    >
      <div className="relative h-36 overflow-hidden sm:h-40">
        {c.picture_url ? (
          <Image
            src={c.picture_url}
            alt={c.title}
            fill
            unoptimized
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-gradient-to-br from-red-500 via-site-primary to-orange-400">
            <span className="text-4xl" aria-hidden>
              🎉
            </span>
          </div>
        )}
        <span className="absolute left-2 top-2 rounded-full bg-red-600 px-2.5 py-0.5 text-xs font-bold text-white shadow">
          開催中
        </span>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <p className="font-semibold text-neutral-100 transition group-hover:text-site-accent">
          {c.title}
        </p>
        {c.description && (
          <p className="mt-1 line-clamp-2 text-sm text-neutral-300">
            {c.description}
          </p>
        )}
        <span className="mt-auto pt-3 text-xs font-medium text-site-accent group-hover:text-site-accent">
          詳細を見る →
        </span>
      </div>
    </a>
  );
}
