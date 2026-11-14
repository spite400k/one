"use client";

import FloorListingClient, {
  type FloorListingClientProps,
} from "@/components/listing/FloorListingClient";

export default function VideocClient(
  props: Omit<FloorListingClientProps, "gridType">,
) {
  return <FloorListingClient {...props} gridType="digital_videoc" />;
}
