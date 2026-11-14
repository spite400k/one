# 検討事項: 他フロアの量産サイトとこのリポジトリ

記録日: 2026-11-14  
更新日: 2026-11-14  
ステータス: videoc 特化 6 サイト追加済み（ギャル / メンズエステ / ハメ撮り / ナンパ / マッサージ / ぽっちゃり）

## 背景

- 本リポジトリは `my-dmm-portal` 由来の **サイト設定駆動** 基盤
- 現状の同梱サイトはすべて **フロア `videoa`（`digital_videoa`）のジャンル特化**
  - 例: `jukujo-av` / `hitodzuma-av` / `nakadashi-av` / `kyonyu-av` / `ntr-av` / `chikubi-av`
- 切替は `sites/<id>.json` + デプロイごとの `SITE_ID` / `NEXT_PUBLIC_SITE_ID`
- 詳細手順: [multi-site.md](./multi-site.md)

## 結論

**同系統のジャンル特化ポータルを他フロアでも量産するなら、このリポジトリを使うのが良い。**

「フロアが違うから別リポジトリ必須」ではない。別リポにするのは、プロダクトの形（UX・データモデル）が明らかに違うときで十分。

## 設定だけでは足りなかった点（確認結果）

**`sites/*.json` + `SITE_REGISTRY` だけでは videoc/comic 特化は成立しなかった。**  
サーバー側のジャンルマージ・フロア拒否・ランキング絞り込みは設定連動済みだが、ホーム CSR などが videoa 前提だった。

| ブロッカー | 内容 | 対応 |
|------------|------|------|
| ホーム CSR | `GenreListingHome` が常に `VideoaClient`、`fetchItems("digital_videoa")` 固定 | `FloorListingClient` + `gridType` |
| `/videoc` | `lockGenreFilter` / `filters.sidebar` 未対応 | 同クライアントに寄せる |
| 女優・監督 facet | `includePeopleFacets` が videoa / photo のみ | videoc を追加（`shouldIncludePeopleFacets`） |
| ホームメタ | `` `${genre}AV作品一覧` `` 固定 | `typeMapping` のフロアラベルを使用 |
| Footer | 全フロア・女優をハードコード | `features.floors` / `showActressHub` / `showGenreIndex` |

### 設定だけで足りていた部分

- フロア許可（`requireFloorAllowed` / `isFloorAllowed`）
- サーバー側ジャンル固定（`mergeDefaultGenres`）
- 女優ハブ OFF（`showActressHub: false` → `/actress` 404）
- Header ナビのフロア絞り込み
- ランキング / sitemap / `generate:content` のサイトスコープ

## 方針: 最初の他フロアは videoc

- **videoc** を先行（動画・女優 facet・一覧 UX が videoa に近い）
- **comic** は後回し（女優なし、サイドバー/コピー/詳細リンクの差分が増える）

## このリポジトリ向きなケース

- 対象が既存フロア（`videoa` / `videoc` / `comic` / `photo` / `digital_doujin`）
- やることが videoa 量産と同型（固定ジャンル・ブランド・1 サイト 1 デプロイ）
- バグ修正・SEO・ランキング改善を全サイトで共有したい

### videoc サイト

| SITE_ID | ジャンル | 設定 |
|---------|----------|------|
| `gyaru-videoc` | ギャル | [`sites/gyaru-videoc.json`](../sites/gyaru-videoc.json) |
| `menseste-videoc` | メンズエステ | [`sites/menseste-videoc.json`](../sites/menseste-videoc.json) |
| `hametori-videoc` | ハメ撮り | [`sites/hametori-videoc.json`](../sites/hametori-videoc.json) |
| `nanpa-videoc` | ナンパ | [`sites/nanpa-videoc.json`](../sites/nanpa-videoc.json) |
| `massage-videoc` | マッサージ | [`sites/massage-videoc.json`](../sites/massage-videoc.json) |
| `pocchari-videoc` | ぽっちゃり | [`sites/pocchari-videoc.json`](../sites/pocchari-videoc.json) |

共通:
- `showActressHub: false`（videoc では女優ハブ／ナビ不要）
- サイドバー: makers / series のみ
- ロゴ / OG / プレースホルダ未作成時は `/img/shared/` の汎用画像（`npm run sync:brand-logos`）
- ローカル: `.env` の `SITE_ID` / `NEXT_PUBLIC_SITE_ID` を両方同じ ID にしてから `npm run dev` を再起動
- 次: 各ジャンルの DB overlaps 検証 → Vercel 別プロジェクトデプロイ

## 注意点（分岐になるポイント）

| 観点 | 内容 |
|------|------|
| videoa 前提の機能 | 女優ハブ・女優/監督サイドバーは AV 向き。comic 等では無効化や文言調整が必要 |
| ジャンル名・ facet | フロアごとに名前体系が違う。`lockGenreFilter` と overlaps 絞り込みの検証が必須 |
| 共有コードのリスク | 1 修正が全サイトに波及する。回帰テスト（特に `siteConfig` / フロア許可）が重要 |
| UX が大きく違う場合 | 雑誌風・まとめ記事中心など別プロダクトなら別リポの方が運用しやすい |

## comic でさらに増える差分（未対応）

- `showActressHub: false` でも詳細の女優リンクが残る可能性
- 出演/監督 facet は実質不要なのに UI が残りやすい
- ホーム intro の「女優・無料サンプル」表現

## 関連パス

| パス | 役割 |
|------|------|
| `sites/*.json` | サイト設定 |
| `src/lib/siteConfig.ts` | レジストリ・設定読込 |
| `src/types/siteConfig.ts` | 設定の型 |
| `src/lib/typeMapping.ts` | フロア ↔ gridType 対応 |
| `src/lib/requireFloorAllowed.ts` | 無効フロアは 404 |
| `src/components/listing/FloorListingClient.tsx` | フロア共通のジャンル固定一覧 |
| `src/lib/fetchItemsData.ts` | `shouldIncludePeopleFacets` |
| `docs/multi-site.md` | videoa ジャンル特化の量産手順 |
