# ジャンル特化ポータル量産基盤

`my-dmm-portal` をベースにした **サイト設定駆動** の 1 コードベースです。  
FANZA 動画検索キーワード上位（熟女 / 人妻・主婦 / 中出し / 巨乳 / 寝取り・寝取られ / 乳首）向けの特化サイト設定を同梱しています。

## クイックスタート

```powershell
copy .env.example .env
# SITE_ID / NEXT_PUBLIC_SITE_ID=kyonyu-av など
# Supabase / DMM アフィリエイトを設定
npm install
npm run dev
```

詳細な量産手順は [docs/multi-site.md](docs/multi-site.md) を参照。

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

| SITE_ID | 固定ジャンル |
|---------|--------------|
| `jukujo-av` | 熟女 |
| `hitodzuma-av` | 人妻・主婦 |
| `nakadashi-av` | 中出し |
| `kyonyu-av` | 巨乳 |
| `ntr-av` | 寝取り・寝取られ |
| `chikubi-av` | 乳首 |
