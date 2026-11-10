# FANZA Portal — Vercel Web Analytics 定期取得

対象: [www.fanzaportal.com](https://www.fanzaportal.com)  
データソース: [Vercel Web Analytics API](https://vercel.com/docs/analytics/web-analytics-api)

## 目的

ダッシュボードと同じ集計（PV / 訪問者 / パス / 流入元 / 国 / デバイス）を毎日取得し、履歴と差分レポートを残す。

## 必要な GitHub Secrets

| Secret | 必須 | 説明 |
|--------|------|------|
| `VERCEL_TOKEN` | Yes | Vercel Access Token（Read 権限） |
| `VERCEL_PROJECT_ID` | Yes | プロジェクト ID（Settings → General） |
| `VERCEL_TEAM_ID` | No | チーム ID（個人アカウントなら不要） |
| `VERCEL_TEAM_SLUG` | No | `VERCEL_TEAM_ID` の代わりに使える |

前提: 対象プロジェクトで **Web Analytics が有効**であること。

## ローカル実行

```bash
# フィクスチャ（API 不要）
npm run analytics:fetch:fixture
npm run analytics:summarize

# 本番 API
export VERCEL_TOKEN=...
export VERCEL_PROJECT_ID=prj_...
# export VERCEL_TEAM_ID=team_...
npm run analytics:fetch
npm run analytics:summarize
```

## 成果物

| パス | 内容 |
|------|------|
| `data/analytics/history.json` | 日次スナップショット履歴 |
| GitHub Actions Job Summary | 差分・シグナルの Markdown |

## ワークフロー

`.github/workflows/web-analytics-daily.yml`

- 毎日 UTC 01:00（JST 10:00 頃）
- `workflow_dispatch` で手動実行可（`dry_run=true` なら commit しない）
- 変更があれば `data/analytics/history.json` を master に直接 commit

## 分析内容

- 期間合計 PV / 訪問者の前回比
- Top paths / referrers / countries / devices
- Path・Referrer の大きな増減
- シグナル: PV 急増減、JP 比率低下、ゼロトラフィック
