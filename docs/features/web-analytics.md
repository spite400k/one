# Genre sites — Vercel Web Analytics 定期取得

データソース: [Vercel Web Analytics API](https://vercel.com/docs/analytics/web-analytics-api)

## 目的

ジャンル特化サイトごとにダッシュボードと同じ集計（PV / 訪問者 / パス / 流入元 / 国 / デバイス）を毎日取得し、履歴と差分レポートを残す。

## 設定

| 置き場所 | 内容 |
|---------|------|
| GitHub Secret `VERCEL_TOKEN` | 必須。共通トークン（Read） |
| GitHub Secret `VERCEL_TEAM_ID` / `VERCEL_TEAM_SLUG` | 任意。チーム配下なら |
| [`data/analytics/watch-sites.json`](../../data/analytics/watch-sites.json) | サイト一覧 + `vercelProjectId` |

`prj_...` は Vercel → Project → Settings → General の Project ID。Secret には入れず JSON に書く。

前提: 各プロジェクトで **Web Analytics が有効**であること。

旧 FANZA Portal 単一履歴は [`data/analytics/history.json`](../../data/analytics/history.json) にアーカイブとして残っている（日次ジョブは触らない）。

## ローカル実行

```bash
# フィクスチャ（API 不要）
npm run analytics:fetch:fixture
npm run analytics:summarize

# 本番 API（enabled かつ vercelProjectId 入りのサイトをループ）
export VERCEL_TOKEN=...
# export VERCEL_TEAM_ID=team_...
npm run analytics:fetch
npm run analytics:summarize

# 1 サイトだけ
node scripts/analytics/fetch_web_analytics.mjs --repo . --append --site-id kyonyu-av
```

## 成果物

| パス | 内容 |
|------|------|
| `data/analytics/sites/<siteId>/history.json` | サイト別日次スナップショット |
| GitHub Actions Job Summary | サイトごとの差分・シグナル |

## ワークフロー

`.github/workflows/web-analytics-daily.yml`

- 毎日 UTC 01:00（JST 10:00 頃）
- `workflow_dispatch` で手動実行可（`dry_run=true` なら commit しない）
- 変更があれば `data/analytics/sites/` を既定ブランチへ直接 commit

## 分析内容

- 期間合計 PV / 訪問者の前回比
- Top paths / referrers / countries / devices
- Path・Referrer の大きな増減
- シグナル: PV 急増減、JP 比率低下、ゼロトラフィック
