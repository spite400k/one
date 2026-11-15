#!/usr/bin/env bash
# Vercel Ignored Build Step:
#   exit 1 → build / exit 0 → skip
#
# Push 時は AUTO_DEPLOY_ON_PUSH=1 の代表だけビルドする。
# 代表（各フロア1つ）:
#   videoa → one-kyonyu
#   videoc → one-videoc-gyaru
#   comic  → デプロイ済み comic プロジェクトを1つ選び同 env を付与
# 他はスキップ。手動は Redeploy 時に
# 「Use project's Ignore Build Step」を外す。
#
# 全プロジェクトの Ignored Build Step (Custom):
#   bash scripts/vercel-ignore-build.sh
set -euo pipefail

if [[ "${AUTO_DEPLOY_ON_PUSH:-}" == "1" ]]; then
  echo "✅ AUTO_DEPLOY_ON_PUSH=1 — proceed with build"
  exit 1
fi

echo "🛑 skip (set AUTO_DEPLOY_ON_PUSH=1 on representative projects only)"
exit 0
