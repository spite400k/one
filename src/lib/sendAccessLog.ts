export type AccessLogParams = {
  accessType: string;
  screenId: string;
  itemId?: string | null;
};

export async function sendAccessLog({
  accessType,
  screenId,
  itemId = null,
}: AccessLogParams) {
  try {
    const res = await fetch("/api/access-history", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        access_type: accessType,
        screen_id: screenId,
        item_id: itemId,
      }),
    });

    if (!res.ok) {
      console.error("Failed to send access log:", res.status);
    }
  } catch (e) {
    console.error("Failed to send access log:", e);
  }
}
