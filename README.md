# ジャンル特化ポータル量産基盤

`my-dmm-portal` をベースにした **サイト設定駆動** の 1 コードベースです。  
FANZA 動画検索キーワード上位（videoa）と、videoc 試作（ギャル）向けの特化サイト設定を同梱しています。

## クイックスタート

```powershell
copy .env.example .env
# SITE_ID / NEXT_PUBLIC_SITE_ID=kyonyu-av など
# Supabase / DMM アフィリエイトを設定
npm install
npm run dev
```

詳細な量産手順は [docs/multi-site.md](docs/multi-site.md)、公開チェック星取表は [docs/genre-launch-checklist.md](docs/genre-launch-checklist.md) を参照。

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

| SITE_ID | コンセプト | primary | background |
|---------|------------|---------|------------|
| `jukujo-av` | 夜のラウンジ（琥珀） | `#f59e0b` | `#3d2a12` |
| `hitodzuma-av` | 秘密のリップ（ローズ） | `#fb7185` | `#3f1a28` |
| `nakadashi-av` | ヒート（赤） | `#ef4444` | `#3a1218` |
| `kyonyu-av` | グラムポップ（ピンク） | `#ec4899` | `#3b1530` |
| `ntr-av` | 禁断ネオン（紫） | `#a855f7` | `#1e1435` |
| `chikubi-av` | ピーチサン（黄み橙） | `#fb923c` | `#3a2410` |
| `gyaru-videoc` | ギャル素人（シアン）/ videoc | `#06b6d4` | `#0c2a32` |
| `menseste-videoc` | メンズエステ素人（エメラルド）/ videoc | `#34d399` | `#0f2922` |
| `hametori-videoc` | ハメ撮り素人（オレンジ）/ videoc | `#ea580c` | `#2a1810` |
| `nanpa-videoc` | ナンパ素人（ブルー）/ videoc | `#3b82f6` | `#0f1c2e` |
| `massage-videoc` | マッサージ素人（スカイ）/ videoc | `#0ea5e9` | `#0c2430` |
| `pocchari-videoc` | ぽっちゃり素人（ライム）/ videoc | `#84cc16` | `#1a2410` |
| `futanari-comic` | ふたなりコミック（ローズ） | `#f43f5e` | `#2a1218` |
| `ntr-comic` | NTRコミック（バイオレット） | `#7c3aed` | `#1a1030` |
| `gyaru-comic` | ギャルコミック（マゼンタ） | `#db2777` | `#2a1520` |
| `nyotaika-comic` | 女体化コミック（インディゴ） | `#6366f1` | `#15152e` |
| `saimin-comic` | 催眠コミック（ティール） | `#14b8a6` | `#0f2422` |
| `choukyou-comic` | 調教コミック（アンバー） | `#b45309` | `#24180c` |
| `shokushu-comic` | 触手コミック（グリーン） | `#22c55e` | `#102418` |

`theme`（primary / background / surface 等）は `<html>` の CSS 変数経由で `bg-site-primary` / `bg-site-bg` などに反映されます。
