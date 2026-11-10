export interface MstActress {
  id: number;
  actress_id: number;
  name: string;
  name_kana?: string | null;
  name_en?: string | null;
  image_url?: string | null;
  updated_at?: string | null; // ISO形式のタイムスタンプ文字列
  created_at?: string | null;
}
