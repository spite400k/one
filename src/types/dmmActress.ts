// src/types/dmm.ts

export interface DMMActress {

  actress_id: string;
  name: string;
  ruby?: string;
  bust?: string;
  cup?: string;
  waist?: string;
  hip?: string;
  height?: string;
  birthday?: string;
  blood_type?: string;
  hobby?: string;
  prefectures?: string;
  imageURL?: {
    small?: string;
    large?: string;
  };
  listURL?: {
    digital?: string;
    monthly?: string;
    mono?: string;
  };
  image_url?: string; // mst_actress互換用
  x_account?: string | null;
  ai_summary?: string | null;
  ai_career?: string | null;
  ai_appeal?: string | null;
}

export interface DMMActressResponse {
  result?: {
    actress?: DMMActress[];
  };
}
