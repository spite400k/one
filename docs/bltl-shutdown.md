# bltl.fanzaportal.com 完全遮断手順

更新日: 2026-07-15（master 反映時に Section B を現行実装に合わせて更新）

## なぜコードだけでは止まらないか

本番確認結果:

| ホスト | 挙動 |
|--------|------|
| `av.fanzaportal.com` | www へ 308/301（このリポジトリ側の設定が効いている） |
| `bltl.fanzaportal.com` | **独自サイトとして 200 配信中**（「FANZA Portal BL・TL専門」） |

`bltl` は DNS が同じ Vercel でも、**別プロジェクトにドメインが紐づいている**状態です。  
このリポジトリ（www 用）の `middleware` / `next.config` は、ドメインが紐づいていない限り実行されません。

---

## やることは2段階

### A. 運用（これが本体・今すぐ）

#### 1) Vercel でドメインの付け替え

1. Vercel Dashboard を開く
2. **BL/TL 専門サイトのプロジェクト**を探す（`bltl.fanzaportal.com` が Domains に付いている方）
3. Domains から削除:
   - `bltl.fanzaportal.com`
   - `www.bltl.fanzaportal.com`（あれば）
4. **www 用プロジェクト（my-dmm-portal）** の Domains に追加:
   - `bltl.fanzaportal.com`
   - （任意）`www.bltl.fanzaportal.com`
5. デプロイ完了後に確認:

```bash
curl -sI https://bltl.fanzaportal.com/robots.txt
# → 200 / body に Disallow: / （Sitemap 行なし）

curl -sI https://bltl.fanzaportal.com/sitemap.xml
# → 410 Gone

curl -sI https://bltl.fanzaportal.com/
# → 410 Gone（現行 master は www へ 301 せずクロール予算を守る）
```

#### 2) すぐに止めたい場合の暫定（BL/TL プロジェクト側）

ドメイン移管の前でも、BL/TL プロジェクトにだけでも入れてください。

`vercel.json`（BL/TL プロジェクト直下）:

```json
{
  "redirects": [
    {
      "source": "/:path*",
      "destination": "https://www.fanzaportal.com/:path*",
      "permanent": true
    }
  ]
}
```

または `public/robots.txt` を暫定で:

```txt
User-agent: *
Disallow: /
```

あわせて `public/sitemap*.xml` を削除し、再デプロイ。

#### 3) Bing / GSC の掃除

1. Bing Webmaster  
   - プロパティは **`https://www.fanzaportal.com`** を正にする  
   - `bltl` の sitemap エントリを削除  
   - www の `https://www.fanzaportal.com/sitemap.xml` を新規 Submit
2. Google Search Console  
   - `bltl` プロパティがある場合は「アドレス変更」またはプロパティ削除  
   - www のみで sitemap 管理

---

### B. このリポジトリ側（ドメイン移管後に効く）

現行 master の実装（クロール予算優先）:

| リクエスト | 応答 |
|------------|------|
| `bltl` / `av` `/robots.txt` | `Disallow: /`（Sitemap なし） |
| `bltl` / `av` その他 | **410 Gone**（www へ 301 しない） |

関連ファイル:

- `middleware.ts`（`isBlockedCrawlHost` 判定）
- `src/lib/isBlockedCrawlHost.ts`
- `src/app/robots.ts`（blocked host なら Disallow）

ホスト正規化（apex→www、`dmmportal.jp` 等）は middleware で 1 ホップ 301。  
`next.config.ts` には host redirect を置かない（bltl/av の 410 と競合するため）。

---

## 成功条件チェックリスト

- [ ] `bltl` の HTML が 410 または robots で遮断される
- [ ] `bltl/robots.txt` が `Disallow: /` のみ
- [ ] `bltl/sitemap.xml` が 410（または存在しない）
- [ ] Bing の sitemap 一覧から bltl URL が消える／処理停止
- [ ] Bing に www の sitemap だけが Submitted になっている

---

## 注意

- sitemap を www へ 301 すると、Bing が「bltl と www の sitemap が同一」と誤認しやすいので **410** にしています。
- BL/TL コンテンツを www 側で残したい場合は、移管後に www 配下へ適切に寄せてから内部リンクしてください（今回の遮断とは別タスク）。
