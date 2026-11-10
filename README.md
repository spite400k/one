# ジャンル特化ポータル量産基盤

`my-dmm-portal` をベースにした **サイト設定駆動** の 1 コードベースです。  
第1サイトは AV（`digital` / `videoa`）× ジャンル「巨乳」です。

## クイックスタート

```powershell
copy .env.example .env
# SITE_ID / NEXT_PUBLIC_SITE_ID=kyonyu-av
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
