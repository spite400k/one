// =========================
// 🎯 ジャンル別スコア設定（Next.js / TypeScript版）
// =========================

export type GenreAxis = {
  key: string;
  label: string;
  weight: number;
};

export type GenreConfig = {
  axes: GenreAxis[];
  score_type: string;
  review_bias_factor: number;
};

const defaultConfig: GenreConfig = {
  axes: [
    { key: "axis1", label: "ジャンル軸1", weight: 0.5 },
    { key: "axis2", label: "ジャンル軸2", weight: 0.5 },
  ],
  score_type: "standard",
  review_bias_factor: 1.0,
};

const genreSwitcher: Record<string, GenreConfig> = {
  // =========================
  // 📺 DMMTV
  // =========================
  dmmtv_video: {
    axes: [
      { key: "visual", label: "映像クオリティ", weight: 0.6 },
      { key: "story", label: "ストーリー性", weight: 0.4 },
    ],
    score_type: "streaming",
    review_bias_factor: 1.0,
  },

  // =========================
  // 📚 電子書籍
  // =========================
  ebook_comic: {
    axes: [
      { key: "visual", label: "ビジュアルインパクト", weight: 0.6 },
      { key: "story", label: "ストーリー性", weight: 0.4 },
    ],
    score_type: "comic",
    review_bias_factor: 1.0,
  },

  ebook_novel: {
    axes: [
      { key: "world", label: "世界観構築", weight: 0.7 },
      { key: "tempo", label: "読みやすさ・テンポ", weight: 0.3 },
    ],
    score_type: "novel",
    review_bias_factor: 1.0,
  },

  ebook_otherbooks: {
    axes: [
      { key: "practicality", label: "実用性", weight: 0.6 },
      { key: "clarity", label: "わかりやすさ", weight: 0.4 },
    ],
    score_type: "business",
    review_bias_factor: 1.0,
  },

  ebook_photo: {
    axes: [
      { key: "visual", label: "ビジュアル完成度", weight: 0.7 },
      { key: "concept", label: "コンセプト性", weight: 0.3 },
    ],
    score_type: "photo",
    review_bias_factor: 1.0,
  },

  // =========================
  // 🎤 LOD（48グループ系）
  // =========================
  lod_akb48: idolStreamConfig(),
  lod_hkt48: idolStreamConfig(),
  lod_ngt48: idolStreamConfig(),
  lod_nmb48: idolStreamConfig(),
  lod_ske48: idolStreamConfig(),
  lod_stu48: idolStreamConfig(),

  lod_rod: {
    axes: [
      { key: "archival", label: "アーカイブ価値", weight: 0.6 },
      { key: "nostalgia", label: "懐かしさ・希少性", weight: 0.4 },
    ],
    score_type: "archive",
    review_bias_factor: 1.0,
  },

  // =========================
  // 🛒 物販（mono）
  // =========================
  mono_book: {
    axes: [
      { key: "content_quality", label: "内容充実度", weight: 0.6 },
      { key: "value", label: "コストパフォーマンス", weight: 0.4 },
    ],
    score_type: "product",
    review_bias_factor: 1.0,
  },

  mono_cd: {
    axes: [
      { key: "music_quality", label: "楽曲完成度", weight: 0.6 },
      { key: "collector", label: "特典・限定価値", weight: 0.4 },
    ],
    score_type: "product",
    review_bias_factor: 1.0,
  },

  mono_dvd: {
    axes: [
      { key: "visual", label: "映像品質", weight: 0.6 },
      { key: "bonus", label: "特典価値", weight: 0.4 },
    ],
    score_type: "product",
    review_bias_factor: 1.0,
  },

  mono_hobby: {
    axes: [
      { key: "design", label: "デザイン完成度", weight: 0.6 },
      { key: "collectibility", label: "コレクション性", weight: 0.4 },
    ],
    score_type: "product",
    review_bias_factor: 1.0,
  },

  mono_kaden: {
    axes: [
      { key: "functionality", label: "機能性", weight: 0.6 },
      { key: "cost_perf", label: "コスパ", weight: 0.4 },
    ],
    score_type: "product",
    review_bias_factor: 1.0,
  },

  // =========================
  // 💻 PCソフト
  // =========================
  pcsoft_digital_pcgame: {
    axes: [
      { key: "gameplay", label: "ゲーム性", weight: 0.6 },
      { key: "immersion", label: "没入感", weight: 0.4 },
    ],
    score_type: "interactive",
    review_bias_factor: 1.1,
  },

  pcsoft_digital_pcsoft: {
    axes: [
      { key: "usability", label: "使いやすさ", weight: 0.6 },
      { key: "functionality", label: "機能充実度", weight: 0.4 },
    ],
    score_type: "software",
    review_bias_factor: 1.0,
  },
};

// 共通化（48グループ）
function idolStreamConfig(): GenreConfig {
  return {
    axes: [
      { key: "performance", label: "パフォーマンス完成度", weight: 0.6 },
      { key: "fan_value", label: "ファン満足度", weight: 0.4 },
    ],
    score_type: "idol_stream",
    review_bias_factor: 1.1,
  };
}

// =========================
// 🎯 エクスポート関数
// =========================
export function getGenreConfig(genreType?: string): GenreConfig {
  if (!genreType) return defaultConfig;
  return genreSwitcher[genreType] ?? defaultConfig;
}