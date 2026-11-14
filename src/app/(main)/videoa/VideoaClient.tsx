"use client";

import FloorListingClient, {
  type FloorListingClientProps,
} from "@/components/listing/FloorListingClient";

export default function VideoaClient(
  props: Omit<FloorListingClientProps, "gridType">,
) {
  return <FloorListingClient {...props} gridType="digital_videoa" />;
}
