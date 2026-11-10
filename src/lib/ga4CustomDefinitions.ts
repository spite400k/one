/**
 * GA4 管理画面で登録するカスタム定義・コンバージョンの一覧。
 * 管理画面: 管理 > データ表示 > カスタム定義 / コンバージョン
 */
export const GA4_CUSTOM_EVENT_PARAMS = {
  item_id: "コンテンツID",
  item_name: "作品名",
  partner: "パートナー",
  content_type: "フロア種別",
} as const;

export const GA4_CONVERSION_EVENTS = [
  "affiliate_click",
  "international_affiliate_click",
] as const;
