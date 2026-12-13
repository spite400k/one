# サイト運用方針（2026-12 更新: 凍結解除）

更新日: 2026-12-13  
関連: [exposure-playbook-2026-12.md](./exposure-playbook-2026-12.md) / [genre-launch-checklist.md](./genre-launch-checklist.md) / [multi-site.md](./multi-site.md)

## 方針（現行）

**凍結は解除。** 定義済みサイトはデプロイ・GSC・監視・露出施策の対象にしてよい。

優先はなお **検索露出（表示）を増やすこと**。CTR 実験は表示母数が付いてから。

| 優先 | やること |
|:----:|----------|
| 1 | ハブ（`/` `/new` フロア `/actress`）のインデックス |
| 2 | 主ジャンル KW の監視（watchwords）と sitemap 健全化 |
| 3 | 表示が出たサイトから title/CTR を1本ずつ |

作品・女優の **大量 noindex 解除はしない**（薄いページ洪水で露出が却って落ちる）。

## 全力（本命3本・引き続き最優先）

| 優先 | SITE_ID | キーワード | 本番 |
|:----:|---------|------------|------|
| 1 | `kyonyu-av` | 巨乳 | https://kyonyu.vercel.app |
| 2 | `hitodzuma-av` | 人妻・主婦 | https://hitoduma.vercel.app |
| 3 | `jukujo-av` | 熟女 | https://jukujo.vercel.app |

GSC 調査（2026-12-13）時点では jukujo 以外はほぼ未点火。露出プレイブックの Phase A を本命から実施。

## 並行監視・露出対象（凍結解除）

ホストと `seo.siteUrl` が揃っているものから Rank Watch / 露出施策を進める。

| SITE_ID | 本番 | 備考 |
|---------|------|------|
| `ntr-av` | https://netori.vercel.app | 複製候補。表示0・未登録236 |
| `nanpa-videoc` | https://nanpa.vercel.app | ナンパ videoc |
| `gyaru-videoc` | https://gyaru-gyaru.vercel.app | ギャル videoc |
| `futanari-comic` | https://futanari.vercel.app | ホストは `futanari`（JSON 要一致確認済み想定） |

## 定義あり・ホスト未確定（先にデプロイ整合）

JSON はあるが本番ホスト未確定／未デプロイのものは、**ホスト確定 → GSC 追加 → 監視 ON** の順。

| 区分 | SITE_ID |
|------|---------|
| videoa | `nakadashi-av` / `bishojo-av` |
| videoc | `hametori-videoc` / `menseste-videoc` / `massage-videoc` / `pocchari-videoc` |
| comic | `ntr-comic` / `gyaru-comic` / `nyotaika-comic` / `shyuchi-comic` / `kosoku-comic` / `shokushu-comic` |
| doujin | `hololive-doujin` |

※ `futanari-comic` の JSON `seo.siteUrl` が `futanari-comic.vercel.app` のままなら、実ホスト `futanari.vercel.app` に合わせること（調査済み）。

## 点火判定（28日窓・変更なし）

| 状態 | 目安 | 次の一手 |
|------|------|----------|
| 未点火 | 表示ほぼ0 | ハブ index / sitemap / 内部リンクのみ |
| 点火 | 表示はあるが CTR 低 | title/description/H1 をサイト別に1施策 |
| 収益シグナル | CTA クリックが週単位 | 独自ドメイン検討 |

## 旧方針メモ

2026-11 は「本命3本がクリックを取るまで他を凍結」だった。2026-12-13 に解除。詳細手順は [exposure-playbook-2026-12.md](./exposure-playbook-2026-12.md)。
