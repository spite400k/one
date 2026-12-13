# 本命サイト優先方針（2026-11）

更新日: 2026-11-18  
関連: [affiliate-ops-notes-2026-11.md](./affiliate-ops-notes-2026-11.md)（調査・評価の全文） / [genre-launch-checklist.md](./genre-launch-checklist.md) / [multi-site.md](./multi-site.md)

## 方針

**少数公開 → 測定 → 勝ち型を複製。**  
設定ファイルを増やすことより、本命3本のインデックス・CTR・アフィリクリックを伸ばす。

- 新規 `sites/*.json` 追加・videoc/comic 追加デプロイは **本命3本が「表示→クリック」を取れるまで凍結**
- 本家 `fanzaportal.com` はハブとして維持（止めない）
- Rank Watch / 手作業の改善は本命3本のみ

## 本命3本（全力）

FANZA 動画検索需要上位 × 本番200 × ホスト名とジャンルが一致。

| 優先 | SITE_ID | キーワード | 本番 | 理由 |
|:----:|---------|------------|------|------|
| 1 | `kyonyu-av` | 巨乳 | https://kyonyu.vercel.app | 需要大・代表デプロイ・ブランド画像済 |
| 2 | `hitodzuma-av` | 人妻・主婦 | https://hitoduma.vercel.app | 需要大・本番安定（ホストは `hitoduma`） |
| 3 | `jukujo-av` | 熟女 | https://jukujo.vercel.app | 需要1位帯・本番安定 |

## 監視のみ（改善は後回し）

| SITE_ID | 本番 | 扱い |
|---------|------|------|
| `ntr-av` | https://netori.vercel.app | Rank Watch **無効**。落ちたら見るだけ |
| `nanpa-videoc` | https://nanpa.vercel.app | Rank Watch **無効**。ナンパジャンルで運用（本命外・監視のみ） |
| `gyaru-videoc` | https://gyaru-gyaru.vercel.app | Rank Watch **無効**。ギャルジャンル videoc（本命外・監視のみ） |

## 凍結（新規デプロイ・拡充しない）

| 区分 | SITE_ID |
|------|---------|
| videoa 未完 | `nakadashi-av` / `bishojo-av` |
| videoc | `hametori-videoc` / `menseste-videoc` / `massage-videoc` / `pocchari-videoc` |
| comic | `futanari-comic` / `ntr-comic` / `gyaru-comic` / `nyotaika-comic` / `shyuchi-comic` / `kosoku-comic` / `shokushu-comic` |
| doujin | `hololive-doujin`（2026-11 同人検索1位。定義のみ・デプロイ凍結） |

JSON 定義の削除は不要。**デプロイ・GSC追加・Rank Watch 有効化だけ止める。**

## 本命3本の進捗

| ステップ | 状態 |
|----------|------|
| GSC 追加・所有権・SA・sitemap | **済（2026-11-18）** |
| URL 検査（`/` `/new` 代表作品） | 未確認なら実施 |
| 週次の表示 / CTR / アフィリクリック | **これから（測定フェーズ）** |

測定中にやること:

1. 未実施ならトップ・新着・代表作品1本の URL 検査（インデックス登録リクエスト可）
2. アフィリクリック（admin）を週1で確認。本命だけ見る
3. 28日窓で点火判定（下表）。満たした1本だけ独自ドメインへ

判定（目安・28日窓）:

| 状態 | 目安 | 次の一手 |
|------|------|----------|
| 未点火 | 表示ほぼ0 | sitemap / 内部リンク / インデックス品質のみ |
| 点火 | 表示はあるが CTR 低 | title/description/H1 のみサイト別にずらす |
| 収益シグナル | CTA クリックが週単位で出る | 独自ドメイン検討 → 同型を1本だけ複製 |

## 複製を再開する条件

次を **どれか1本** で満たしたら、凍結解除して同フロアを1本だけ追加してよい。

- 主要KW（ジャンル名）で安定表示がある
- またはアフィリクリックが週次で継続している

複製順の候補（条件達成後）: `ntr-av` → `nakadashi-av` → videoc 代表1本（ホスト名を中身と一致させてから）。
