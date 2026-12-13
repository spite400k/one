# GSC「アクセス禁止（403）」切り分け — Googlebot 誤爆確認

対象: www.fanzaportal.com  
最終確認: 2026-11-02（Asia/Tokyo）

## 結論（いま分かっていること）

1. **アプリ middleware / `vercel.json` は Googlebot・Google-InspectionTool・Google-Site-Verification を国外からも通す実装になっている**（テストあり。GSC 所有権 HTML 確認は Site-Verification UA）。
2. 本番 HTML へのリクエストは、非 JP からのアクセスで **Cloudflare が `cf-mitigated: challenge`（Just a moment...）を返す**。
3. GSC の「アクセス禁止（403）が原因でブロック」**35件**のサンプルは取得済み（www 25 / apex 10、2026-10-17〜23）。Events 上 AS15169 の Challenge/Block は 0。残要因は Vercel 国外ゲート（PR #34 前の GoogleOther 等）と、apex/legacy を deny より先に 301 していなかった順序バグ。
4. 偽装 Googlebot UA の curl が 403 なだけでは誤爆確定にはならない（Google IP 以外は検証 Bot 扱いにならない）。**GSC ライブテスト or Security Events で実 Google の結果を見る。**

## レイヤの見分け方

```bash
curl -sS -D - -o /tmp/body.html \
  -A 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)' \
  'https://www.fanzaportal.com/' | head -40
```

| 兆候 | レイヤ |
|------|--------|
| `cf-mitigated: challenge` + 本文 `Just a moment...` | **Cloudflare**（Bot Fight / Managed Challenge 等） |
| `server: cloudflare` だが本文が短い `Forbidden`、かつ `x-vercel-id` あり | Vercel middleware / mitigate |
| `BEHIND_CLOUDFLARE` 由来の直アクセス拒否 | CF-Ray なしのオリジン直叩き |

2026-11-02 の観測（US 実行環境）: HTML は CF challenge、`/robots.txt` は 200 でオリジン到達。

## Cloudflare でやること（P0・ダッシュボード）

コード変更だけでは Bot Fight Mode は直らない。

1. **Security → Events**  
   - 直近の Block / Challenge を開き、User-Agent に `Googlebot` / `Google-InspectionTool`、AS **15169**（Google）があるか確認。
2. **Security → Bots**  
   - **Bot Fight Mode** が ON なら、検証済み検索 Bot まで巻き込んでいないか確認。  
   - GSC ライブテストが Challenge/403 のままなら、次のいずれか:
     - Bot Fight Mode を **OFF**（推奨しやすい）
     - または **Configuration Rules / WAF Skip** ではなく、公式どおり **Verified bots を許可**できるプラン設定を使う  
     - 補助: IP Access / WAF で **AS15169 Allow**（過剰ブロック緩和）
3. **Security → WAF → Custom rules**  
   - `cloudflare/waf-expressions.json` の「Block non-Japan visitors」を貼り直し。  
   - 式に `cf.client.bot` と `lower(http.user_agent) contains "googlebot"` / `"google-inspectiontool"` が含まれること。
4. **GSC → URL 検査**（登録済み代表 URL）  
   - 「ライブテスト」が 200 / インデックス登録可になるまで繰り返す。  
   - 例: `/comic` `/actress` `/videoa` `/actress/1085397`

## リポジトリ側の防御（コード）

- `src/lib/accessGate.ts` … 国外ゲートの検索 Bot 許可（`GoogleOther` / `Storebot-Google` 等を含む）
- `vercel.json` … 同上を mitigate deny の例外に同期
- `src/lib/botControl.ts` + `cloudflare/waf-expressions.json` … WAF 生成式の許可トークン

デプロイ後も **CF Bot Fight が残っていると GSC 403 は消えうる**。ダッシュボード作業が本体。

## 完了条件

- [ ] Security Events に実 Googlebot（AS15169）の Challenge/Block が近日付でない
- [ ] GSC URL 検査ライブテストが代表 URL で成功
- [ ] 「ページのインデックス登録」の 403 件数が減少（週次）
- [ ] 登録済み件数がこれ以上急減していない
