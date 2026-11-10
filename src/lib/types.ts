// params から string を安全に取得するユーティリティ
export function getIdParam(content_id?: string | string[]): string | null {
  if (typeof content_id === "string") return content_id;
  if (Array.isArray(content_id)) return content_id[0];
  return null;
}
