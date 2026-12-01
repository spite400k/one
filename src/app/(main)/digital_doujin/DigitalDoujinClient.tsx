"use client";

import FloorListingClient, {
  type FloorListingClientProps,
} from "@/components/listing/FloorListingClient";
import type { DMMItem } from "@/types/dmm";

type Props = Omit<FloorListingClientProps, "gridType" | "initialVideos"> & {
  initialDigitalDoujin: DMMItem[];
};

export default function DigitalDoujinClient({
  initialDigitalDoujin,
  ...rest
}: Props) {
  return (
    <FloorListingClient
      {...rest}
      initialVideos={initialDigitalDoujin}
      gridType="doujin_digital_doujin"
    />
  );
}
