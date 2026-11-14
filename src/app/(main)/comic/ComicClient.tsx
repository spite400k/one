"use client";

import FloorListingClient, {
  type FloorListingClientProps,
} from "@/components/listing/FloorListingClient";
import type { DMMItem } from "@/types/dmm";

type Props = Omit<FloorListingClientProps, "gridType" | "initialVideos"> & {
  initialComics: DMMItem[];
};

export default function ComicClient({ initialComics, ...rest }: Props) {
  return (
    <FloorListingClient
      {...rest}
      initialVideos={initialComics}
      gridType="ebook_comic"
    />
  );
}
