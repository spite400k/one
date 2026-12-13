# Cloudflare 設定スニペット

## WAF カスタムルール

`scripts/generate-cloudflare-waf-rules.ts` で `src/lib/botControl.ts` と同期生成されます。

```bash
npm run generate:cloudflare-waf
```

生成物: `cloudflare/waf-expressions.json`

| ルール | アクション | 目的 |
|--------|-----------|------|
| Block non-Japan visitors | Block | JP 以外を拒否（`cf.client.bot` + `lower(http.user_agent)` で Googlebot / Google-InspectionTool 等を除外）。**最優先で追加／更新** |
| Block overseas spam crawlers | Block | Yandex / 360 / Baidu / Bytespider 等の海外スパム Bot |
| Challenge noise-country automated clients | Managed Challenge | CN/SG/RU/HK からの自動化 UA（段階導入用・冗長可） |

### ダッシュボードへの反映（必須）

生成物をリポジトリにコミットしただけでは本番 WAF は変わらない。Cloudflare → **Security** → **WAF** → **Custom rules** で既存ルールの **Edit expression** に `waf-expressions.json` の式を貼り直し **Deploy** する。

`contains` は大文字小文字を区別するため、UA 比較は必ず `lower(http.user_agent) contains "..."` を使う（`Google-InspectionTool` が小文字トークンだけだと除外漏れ→403 になる）。

## Single Redirect（apex → www）

手設定用: [`redirect-rules.json`](./redirect-rules.json)

- **Rules → Redirect Rules** に `Apex to www (301)` を追加
- 条件: `http.host eq "fanzaportal.com"`
- 転送先: `concat("https://www.fanzaportal.com", http.request.uri.path)`（301・クエリ維持）

詳細手順は [docs/infra/cloudflare-setup.md](../docs/infra/cloudflare-setup.md) の「2.1 Single Redirect」を参照。
