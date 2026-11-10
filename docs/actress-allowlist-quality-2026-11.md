# 女優 allowlist 質強化（2026-11）

## 目的

クロール済み未登録サンプルで allowlist 上の女優が大量拒否されていた問題を、**許可リストそのものの質**で抑える。

## 変更概要

1. **即時 prune（DB 不要）**  
   `node scripts/seo/prune_actress_allowlist.mjs`  
   - 残す: Coverage-Valid ∪ 日本検索クリック>0 ∪ CNI サンプル外  
   - 結果: 女優 URL **232 → 31**（`indexable-paths` / `gsc-indexed-paths` / `sitemap-actress.xml`）

2. **生成ロジック**  
   - 女優は GSC 祖父化しない（`shouldRetainCategoryEntry`）  
   - `MIN_ACTRESS_WORK_COUNT=15` / `MIN_ACTRESS_AI_CHARS=200`  
   - `MAX_ACTRESS_URLS=80`

3. **実行時**（既存）  
   - `resolveActressIndexable`: allowlist かつ非 thin のみ index

## 運用

```bash
# GSC エクスポート更新後の再 prune
node scripts/seo/prune_actress_allowlist.mjs --dry-run
node scripts/seo/prune_actress_allowlist.mjs

# Supabase 付きの本再生成（しきい値適用）
npm run generate:content
```

本番後: Search Console で `sitemap-actress.xml` を再送信。
