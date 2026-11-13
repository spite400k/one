/**
 * グローバル CSS の副作用インポート用。
 * Next は `*.module.css` のみ宣言するため、`import "./globals.css"` で TS2882 / 2307 になる。
 * このファイルは script（非モジュール）である必要がある（`export {}` を付けない）。
 */
declare module "*.css";
