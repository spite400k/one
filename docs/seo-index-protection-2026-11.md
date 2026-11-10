# インデックス保護・週間ランキング再クロール（2026-11）

## 現状
- 登録済みは約 **39**（旧基準 703 から急減）
- `/ranking/comic/weekly` `/ranking/digital_doujin/weekly` は登録サンプルにあり
- `/ranking/videoa/weekly` は **検出 - インデックス未登録**（未クロール）

## コード側（本変更）
- 週間ランキング Breadcrumb の死URL（`/ranking/{floor}`）を廃止し、週間ハブを中間に
- ヘッダーから `/ranking/videoa/weekly` へ直接リンク
- URL検査監視リストを主要ハブ＋週間に拡大

## 手動（GSC）
1. URL検査 → `https://www.fanzaportal.com/ranking/videoa/weekly` → インデックス登録をリクエスト
2. 同様に `/ranking` `/videoa` `/comic` `/actress`（残存ハブの再確認）
3. サイトマップ再送信（`sitemap-static.xml` / `sitemap-weekly-ranking.xml`）

※ Cloudflare Bot Fight が Googlebot を Challenge している場合、再リクエストだけでは不足。  
  Security → Bots / Events（AS15169）の確認が別途必要（ダッシュボード作業は任意）。
