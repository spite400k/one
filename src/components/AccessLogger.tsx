"use client";

import { useEffect } from "react";
import { AccessLogParams, sendAccessLog } from "@/lib/sendAccessLog";

type Props = AccessLogParams;

export default function AccessLogger({ accessType, screenId, itemId = null }: Props) {
  useEffect(() => {
    sendAccessLog({ accessType, screenId, itemId });
  }, [accessType, screenId, itemId]);

  return null;
}
