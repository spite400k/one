# ジャンル特化ポータル量産基盤

`my-dmm-portal` をベースにした **サイト設定駆動** の 1 コードベースです。  
FANZA 動画検索キーワード上位（videoa）と、videoc / comic 向けの特化サイト設定を同梱しています。

**現在の運用:** 凍結解除。本命3本を最優先に、ホスト確定サイトは露出拡大を並行。  
方針 → [docs/ops/focus-sites-2026-11.md](docs/ops/focus-sites-2026-11.md) / 手順 → [docs/ops/exposure-playbook-2026-12.md](docs/ops/exposure-playbook-2026-12.md)  
調査・方針メモ（toro比較 / 独自ドメイン判断）→ [docs/ops/affiliate-ops-notes-2026-11.md](docs/ops/affiliate-ops-notes-2026-11.md)

## クイックスタート

```powershell
copy .env.example .env
# SITE_ID / NEXT_PUBLIC_SITE_ID=kyonyu-av など
# Supabase / DMM アフィリエイトを設定
npm install
npm run dev
```

詳細な量産手順は [docs/ops/multi-site.md](docs/ops/multi-site.md)、公開チェック星取表は [docs/ops/genre-launch-checklist.md](docs/ops/genre-launch-checklist.md) を参照。

## 主なコマンド

| コマンド | 内容 |
|----------|------|
| `npm run dev` | 開発サーバー |
| `npm test` | Vitest |
| `npm run build` | 本番ビルド + sitemap 生成 |
| `npm run generate:content` | contentIds / sitemap XML |

## サイト切替

- 設定ファイル: `sites/<id>.json`
- 環境変数: `SITE_ID` / `NEXT_PUBLIC_SITE_ID`
- レジストリ: `src/lib/siteConfig.ts`

| SITE_ID | コンセプト | appearance | primary | background |
|---------|------------|------------|---------|------------|
| `jukujo-av` | 夜のラウンジ（琥珀） | dark | `#f59e0b` | `#3d2a12` |
| `hitodzuma-av` | 秘密のリップ（ローズ） | dark | `#fb7185` | `#3f1a28` |
| `nakadashi-av` | ヒート（赤） | dark | `#ef4444` | `#3a1218` |
| `kyonyu-av` | グラムポップ（ピンク） | dark | `#ec4899` | `#3b1530` |
| `ntr-av` | 禁断ネオン（紫） | dark | `#a855f7` | `#1e1435` |
| `bishojo-av` | 美少女（黄み橙） | dark | `#fb923c` | `#3a2410` |
| `gyaru-videoc` | ギャル素人（シアン）/ videoc | light | `#06b6d4` | `#e6f7fa` |
| `menseste-videoc` | メンズエステ素人（エメラルド）/ videoc | light | `#34d399` | `#e8f7f1` |
| `hametori-videoc` | ハメ撮り素人（オレンジ）/ videoc | light | `#ea580c` | `#faf0e8` |
| `nanpa-videoc` | ナンパ素人（ブルー）/ videoc | light | `#3b82f6` | `#e8f0fa` |
| `massage-videoc` | マッサージ素人（スカイ）/ videoc | light | `#0ea5e9` | `#e5f4fb` |
| `pocchari-videoc` | ぽっちゃり素人（ライム）/ videoc | light | `#84cc16` | `#f2f7e8` |
| `futanari-comic` | ふたなりコミック（ローズ） | light | `#f43f5e` | `#faf0f2` |
| `ntr-comic` | NTRコミック（バイオレット） | light | `#7c3aed` | `#f3effa` |
| `gyaru-comic` | ギャルコミック（マゼンタ） | light | `#db2777` | `#faf0f5` |
| `nyotaika-comic` | 女体化コミック（インディゴ） | light | `#6366f1` | `#eef0fa` |
| `shyuchi-comic` | 羞恥コミック（ティール） | light | `#14b8a6` | `#eaf7f5` |
| `kosoku-comic` | 拘束コミック（アンバー） | light | `#b45309` | `#faf3ea` |
| `shokushu-comic` | 触手コミック（グリーン） | light | `#22c55e` | `#eaf7ef` |

`theme`（primary / background / surface / appearance 等）は `<html>` の CSS 変数経由で `bg-site-primary` / `bg-site-bg` / `text-site-fg` などに反映されます。  
`appearance: "light"` のサイトでは `html.dark` を付けず、高明度背景＋濃色テキストになります（AV は dark シアターのまま）。
