-- アクセス履歴にデプロイ単位の SITE_ID を残す。
-- 既存行はどのサイトか復元できないため null のまま。
-- テーブル未作成の環境では skip する。

DO $$
BEGIN
  IF to_regclass('public.trn_access_history') IS NULL THEN
    RAISE NOTICE 'skip (not found): trn_access_history';
    RETURN;
  END IF;

  ALTER TABLE public.trn_access_history
    ADD COLUMN IF NOT EXISTS site_id text;

  CREATE INDEX IF NOT EXISTS idx_trn_access_history_site_accessed
    ON public.trn_access_history (site_id, accessed_at DESC);
END $$;
