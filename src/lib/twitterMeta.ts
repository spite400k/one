// utils/twitterMeta.ts
import { DMMItem } from "@/types/dmm";
import { getItemDetailHref } from "@/lib/typeMapping";

interface TwitterMeta {
  title: string;
  description: string;
  image: string;
  url: string;
}

export function buildTwitterMeta(data: DMMItem, baseUrl: string): TwitterMeta {
  // サムネイルは最初の画像を利用
  const imageUrl =
    data.sample_images?.find((img) => img.endsWith(".jpg") || img.endsWith(".png")) ??
    `${baseUrl}/default.png`;

  const detailPath =
    getItemDetailHref(data.service, data.floor, data.content_id) ??
    `/${data.floor}/${data.content_id}`;

  return {
    title: data.title,
    description: data.auto_summary ?? "詳細はこちらをご覧ください。",
    image: imageUrl,
    url: `${baseUrl}${detailPath}`,
  };
}
