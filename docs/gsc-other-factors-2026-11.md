# GSC 問題の別要因分析（Bot Fight 除外後）

対象エクスポート: `data/seo/exports/2026-10-31`  
Cloudflare Events: `firewall-events-2026-10-31…`（AS15169 の Challenge/Block = 0）

## 結論サマリー

| 要因 | 深刻度 | 状態 |
|------|--------|------|
| Bot Fight が実 Googlebot を弾いている | — | **否定**（Events） |
| Vercel 国外ゲートが GoogleOther 等を 403 | 中 | **PR #34 で修正済み**（要本番反映確認） |
| クロール済み未登録の女優偏り（allowlist 載りなのに拒否） | **高** | **allowlist 質強化**（232→31）+ 実行時 noindex |
| 検出のみ未登録の同人洪水 | 高 | 供給抑制が次 |
| リダイレクト約 205 / 旧パス・非 www | 中 | クロール予算消費 |
| ソフト404 72 / 5xx 38 | 中 | サンプルURL未取得 |
| 残 403（35件） | 低〜中 | **サンプル取得済み**。apex/旧パスは middleware 順修正で緩和 |

## 1. 403（35件）について

ソース: `data/seo/exports/2026-10-31/アクセス禁止（403）/表.csv`（前回クロール 2026-10-17〜23）

| 内訳 | 件数 |
|------|------|
| `www.fanzaportal.com` | 25 |
| `fanzaportal.com`（apex） | 10 |
| 両方に出る同一パス | 8 |
| タイプ偏り | 同人詳細 11 / ジャンル 10 / videoa 6 ほか |
| レガシー `/comics/` | 2（apex+www のペア） |

- 10/18 のカバレッジ重大問題に **403行が無い** → 10/12 前後の accessGate 導入後に出てきた可能性が高い。
- Events 上、実 Google（AS15169）の Challenge/Block は無し。
- PR #34 以前は **`GoogleOther` / `Storebot-Google` 等が国外ゲートで 403**（CF は `cf.client.bot` で通した後、Vercel middleware が拒否）。
- **実装バグ:** middleware が `shouldDenyAccess` を apex/レガシー 301 **より先**に実行していたため、国外クロールが正規化前のホスト／パスで 403 として記録され得た。
- **対応:** bltl 410 → apex/legacy 301 → 国外ゲート の順に変更（本ブランチ）。www 上の 25 件は PR #34 本番反映後の再クロールで消えるかを確認。

## 2. インデックス崩壊の本体（403以外）

登録済み 703 → **39**（10/23）。除外の大半は:

- クロール済み未登録 **1,392**（サンプル1000中 **女優 47.8%**）
- 検出のみ未登録 **634**（**同人詳細 87.9%**）
- リダイレクト **205**
- noindex 除外 **90**（意図的を含む）

### クロール済み未登録 × allowlist

サンプル女優 478 件のうち:

- **365 件**が `indexable-paths` / `gsc-indexed-paths` に含まれる → **index 許可なのに Google が拒否**
- **113 件**は allowlist 外 → 本来 noindex。リンク経由のクロール浪費

→ B施策: 許可リストの質を上げ、薄いページは実行時 noindex。

### 女優 allowlist 質強化（本ブランチ）

| 項目 | 変更 |
|------|------|
| 件数 | **232 → 31**（CNI 拒否を除外。Valid / クリック有 / 非CNIは残す） |
| しきい値 | 作品 **10→15**、AI 文字 **150→200** |
| 祖父化 | 女優は GSC keep でも質ゲート必須（`shouldRetainCategoryEntry`） |
| 上限 | `MAX_ACTRESS_URLS=80`（再生成時のスコア上位） |
| 再現 | `node scripts/seo/prune_actress_allowlist.mjs` |

DB 付き再生成: `npm run generate:content`（新しいしきい値＋祖父化なしで再計算）。

### 登録済み 39 件の中身

Coverage-Valid サンプルでは **bltl が 8/39**。本体 www の有効ハブはさらに少ない。bltl は 410 返却済みで自然脱落待ち。

## 3. コード対応

- 女優詳細: allowlist でも薄いページは実行時 `noindex`（`resolveActressIndexable`）— PR #36
- `ItemGrid` / `RankingItemGrid` の無効な `<meta robots>` を削除 — PR #36
- middleware: 正規ホスト／レガシーパスの 301 を国外ゲートより前に実行 — PR #37
- 女優 allowlist / sitemap の質強化（本ブランチ）

## 4. 次の手動・運用

1. 本番反映後、sitemap 再送信（`sitemap-actress.xml`）と主要女優の URL 検査
2. `/ranking/videoa/weekly` のインデックス登録リクエスト（PR #35 マージ済み）
3. 同人の検出のみ未登録: sitemap 供給と indexable 再生成の見直し
4. リダイレクト: apex→www が CF Single Redirect で1回に収まっているか Events / クロール統計で確認（middleware はバックアップ）
