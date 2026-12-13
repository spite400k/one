# GSC UI exports (CSV)

`sites/*.json` の SITE_ID ごとにフォルダを用意する。CSV はその下の日付フォルダへ置く。

```text
data/seo/exports/<SITE_ID>/YYYY-MM-DD/
  Performance-on-Search_全体/
    クエリ.csv
    ページ.csv
    ...
```

## SITE_ID 一覧（sites/*.json）

| SITE_ID | siteUrl（定義があるもの） |
|---------|--------------------------|
| `bishojo-av` | — |
| `futanari-comic` | https://futanari-comic.vercel.app |
| `gyaru-comic` | https://gyaru-comic.vercel.app |
| `gyaru-videoc` | https://gyaru-videoc.vercel.app |
| `hametori-videoc` | https://hametori-videoc.vercel.app |
| `hitodzuma-av` | https://hitoduma.vercel.app |
| `hololive-doujin` | https://hololive-doujin.vercel.app |
| `jukujo-av` | https://jukujo.vercel.app |
| `kosoku-comic` | https://kosoku-comic.vercel.app |
| `kyonyu-av` | https://kyonyu.vercel.app |
| `massage-videoc` | https://massage-videoc.vercel.app |
| `menseste-videoc` | https://menseste-videoc.vercel.app |
| `nakadashi-av` | — |
| `nanpa-videoc` | https://nanpa.vercel.app |
| `ntr-av` | https://netori.vercel.app |
| `ntr-comic` | https://ntr-comic.vercel.app |
| `nyotaika-comic` | https://nyotaika-comic.vercel.app |
| `pocchari-videoc` | https://pocchari-videoc.vercel.app |
| `shokushu-comic` | https://shokushu-comic.vercel.app |
| `shyuchi-comic` | https://shyuchi-comic.vercel.app |

日付直下の旧配置（`exports/2026-10-31/` など）は fanzaportal 用のアーカイブ。新規は SITE_ID 配下に置く。
