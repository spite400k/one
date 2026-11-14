# 検討事項: 他フロアの量産サイトとこのリポジトリ

記録日: 2026-11-14  
ステータス: 方針メモ（未実装）

## 背景

- 本リポジトリは `my-dmm-portal` 由来の **サイト設定駆動** 基盤
- 現状の同梱サイトはすべて **フロア `videoa`（`digital_videoa`）のジャンル特化**
  - 例: `jukujo-av` / `hitodzuma-av` / `nakadashi-av` / `kyonyu-av` / `ntr-av` / `chikubi-av`
- 切替は `sites/<id>.json` + デプロイごとの `SITE_ID` / `NEXT_PUBLIC_SITE_ID`
- 詳細手順: [multi-site.md](./multi-site.md)

## 結論

**同系統のジャンル特化ポータルを他フロアでも量産するなら、このリポジトリを使うのが良い。**

「フロアが違うから別リポジトリ必須」ではない。別リポにするのは、プロダクトの形（UX・データモデル）が明らかに違うときで十分。

## このリポジトリ向きなケース

- 対象が既存フロア（`videoa` / `videoc` / `comic` / `photo` / `digital_doujin`）
- やることが videoa 量産と同型
  - 固定ジャンル
  - ブランド・テーマ
  - 1 サイト = 1 デプロイ
- バグ修正・SEO・ランキング改善を全サイトで共有したい

### 想定される追加作業

1. `sites/<id>.json` を追加
   - `dmm.floor` / `dmm.gridType` / `dmm.service`
   - `features.floors`
   - `filters.defaultGenreNames`（必要なら `lockGenreFilter`）
2. `src/lib/siteConfig.ts` の `SITE_REGISTRY` に登録
3. Vercel 等で別プロジェクトを作り、環境変数を設定
4. フロア特性に合わせて機能フラグを調整
   - 例: comic / 同人では `showActressHub: false`
   - sidebar（`actresses` / `directors` など）の見直し

コード側は `typeMapping`・フロア一覧ルート・`requireFloorAllowed` がフロア切替を想定済み。

## 注意点（分岐になるポイント）

| 観点 | 内容 |
|------|------|
| videoa 前提の機能 | 女優ハブ・女優/監督サイドバーは AV 向き。他フロアでは無効化や文言調整が必要 |
| ジャンル名・ facet | フロアごとに名前体系が違う。`lockGenreFilter` と overlaps 絞り込みの検証が必須 |
| 共有コードのリスク | 1 修正が全サイトに波及する。回帰テスト（特に `siteConfig` / フロア許可）が重要 |
| UX が大きく違う場合 | 雑誌風・まとめ記事中心など別プロダクトなら別リポの方が運用しやすい |

## おすすめの進め方

1. **同型の量産**（ジャンル特化・一覧中心・アフィリエイト）→ このリポジトリで続行
2. **最初の他フロア試作**は次のどちらか 1 サイトから
   - `videoc`（動画系で近い）
   - `comic`（女優ハブなしで差分が見えやすい）
3. `sites/*.json` の設定変更だけで足りるか確認する
4. UI / データモデルが別物になってきた時点でリポ分割を検討する（最初から分けない）

## 関連パス

| パス | 役割 |
|------|------|
| `sites/*.json` | サイト設定 |
| `src/lib/siteConfig.ts` | レジストリ・設定読込 |
| `src/types/siteConfig.ts` | 設定の型 |
| `src/lib/typeMapping.ts` | フロア ↔ gridType 対応 |
| `src/lib/requireFloorAllowed.ts` | 無効フロアは 404 |
| `docs/multi-site.md` | videoa ジャンル特化の量産手順 |
