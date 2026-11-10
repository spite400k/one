-- ============================================================
-- RLS 有効化 & ポリシー（supabase db push で適用）
--
-- 対象: アプリ (src/)・バッチ (scripts/) が参照する Supabase テーブル
--
-- 前提（コード調査結果）:
--   * DB への読み書きはすべて service_role クライアント
--     (src/lib/supabaseServer.ts, scripts/weeklyGenreRanking.js) 経由。
--     service_role は RLS をバイパスするため、本 migration で
--     アプリ・バッチの動作は変わらない（現状維持）。
--   * anon キー (src/lib/supabaseClient.ts) の利用は
--     storage.getPublicUrl のみで、Postgres テーブルには触れない。
--     → anon 向けの INSERT / UPDATE / DELETE ポリシーは付けない。
--   * ビュー (vw_*) には ENABLE ROW LEVEL SECURITY しない。
--     ビューは所有者 (postgres) 権限で土台テーブルを読むため、
--     土台テーブル側の RLS 有効化で管理する。
--
-- ポリシー設計:
--   1. 公開マスタ / コンテンツ系テーブル: SELECT のみ anon, authenticated に許可
--   2. trn_campaigns: 掲載中 (is_active かつ期間内) の行のみ SELECT 許可
--   3. trn_likes / trn_access_history: IP アドレス等を含むため
--      anon への SELECT を含む全ポリシーなし（= 全拒否）
--   4. RPC (get_access_ranking 等) は SECURITY INVOKER のまま
--      service_role から呼ばれるため変更不要
--
-- 再実行耐性: DROP POLICY IF EXISTS → CREATE POLICY / to_regclass で
-- 存在しないテーブルは skip するため idempotent
-- ============================================================

DO $$
DECLARE
  t text;
  -- 公開読み取り (SELECT USING (true)) を許可するテーブル
  public_read_tables text[] := ARRAY[
    'mst_actress',
    'mst_director',
    'mst_genre',
    'mst_genre_sort',
    'trn_dmm_items',
    'trn_dmm_works',            -- 旧スキーマ互換（存在すれば適用）
    'dmm_weekly_ranking_pages',
    'dmm_weekly_rankings',
    'dmm_weekly_genre_rankings',
    'dmm_ai_review_summaries',
    'trn_dmm_score_history',
    'trn_contents'
  ];
  -- RLS のみ有効化し anon ポリシーを一切付けないテーブル
  -- （IP アドレス等の個人情報を含むログ系。service_role のみアクセス）
  private_tables text[] := ARRAY[
    'trn_likes',
    'trn_access_history'
  ];
BEGIN
  -- ------------------------------------------------------------
  -- 0. 既存ポリシー削除（db/rls_policies.sql 手動適用済み環境との収束用）
  -- ------------------------------------------------------------
  FOREACH t IN ARRAY public_read_tables || private_tables || ARRAY['trn_campaigns'] LOOP
    IF to_regclass(format('public.%I', t)) IS NULL THEN
      RAISE NOTICE 'skip (not found): %', t;
      CONTINUE;
    END IF;

    EXECUTE format('DROP POLICY IF EXISTS "public_read"   ON public.%I', t);
    EXECUTE format('DROP POLICY IF EXISTS "public_insert" ON public.%I', t);
    EXECUTE format('DROP POLICY IF EXISTS "public_update" ON public.%I', t);
    EXECUTE format('DROP POLICY IF EXISTS "public_delete" ON public.%I', t);
  END LOOP;

  -- 旧ポリシー名（過去の手動適用分があれば削除）
  IF to_regclass('public.trn_campaigns') IS NOT NULL THEN
    DROP POLICY IF EXISTS "public_read_active_campaigns" ON public.trn_campaigns;
  END IF;
  IF to_regclass('public.trn_contents') IS NOT NULL THEN
    DROP POLICY IF EXISTS "public_read_like_counts"   ON public.trn_contents;
    DROP POLICY IF EXISTS "public_insert_like_counts" ON public.trn_contents;
    DROP POLICY IF EXISTS "public_update_like_counts" ON public.trn_contents;
  END IF;
  IF to_regclass('public.trn_likes') IS NOT NULL THEN
    DROP POLICY IF EXISTS "deny_anon_all"           ON public.trn_likes;
    DROP POLICY IF EXISTS "public_insert_likes"     ON public.trn_likes;
    DROP POLICY IF EXISTS "public_delete_own_likes" ON public.trn_likes;
  END IF;
  IF to_regclass('public.trn_access_history') IS NOT NULL THEN
    DROP POLICY IF EXISTS "deny_anon_all"                 ON public.trn_access_history;
    DROP POLICY IF EXISTS "public_insert_access_history"  ON public.trn_access_history;
  END IF;

  -- ------------------------------------------------------------
  -- 1. 公開読み取りテーブル: RLS ON + SELECT ポリシー
  -- ------------------------------------------------------------
  FOREACH t IN ARRAY public_read_tables LOOP
    IF to_regclass(format('public.%I', t)) IS NULL THEN
      CONTINUE;
    END IF;

    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);

    EXECUTE format(
      'CREATE POLICY "public_read" ON public.%I FOR SELECT TO anon, authenticated USING (true)',
      t
    );

    EXECUTE format('GRANT SELECT ON public.%I TO anon, authenticated', t);
    -- 過去に付与した書き込み権限があれば剥奪（コード上 anon の書き込みは存在しない）
    EXECUTE format('REVOKE INSERT, UPDATE, DELETE ON public.%I FROM anon, authenticated', t);

    RAISE NOTICE 'applied public_read policy: %', t;
  END LOOP;

  -- ------------------------------------------------------------
  -- 2. trn_campaigns: 掲載中キャンペーンのみ公開
  -- ------------------------------------------------------------
  IF to_regclass('public.trn_campaigns') IS NOT NULL THEN
    ALTER TABLE public.trn_campaigns ENABLE ROW LEVEL SECURITY;

    CREATE POLICY "public_read"
      ON public.trn_campaigns
      FOR SELECT TO anon, authenticated
      USING (
        is_active = true
        AND start_at <= now()
        AND end_at >= now()
      );

    GRANT SELECT ON public.trn_campaigns TO anon, authenticated;
    REVOKE INSERT, UPDATE, DELETE ON public.trn_campaigns FROM anon, authenticated;

    RAISE NOTICE 'applied campaign policy: trn_campaigns';
  END IF;

  -- ------------------------------------------------------------
  -- 3. ログ系テーブル: RLS ON のみ（ポリシーなし = anon 全拒否）
  --    読み書きは service_role 経由の API (like/*, access-history) が担う
  -- ------------------------------------------------------------
  FOREACH t IN ARRAY private_tables LOOP
    IF to_regclass(format('public.%I', t)) IS NULL THEN
      CONTINUE;
    END IF;

    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format(
      'REVOKE SELECT, INSERT, UPDATE, DELETE ON public.%I FROM anon, authenticated',
      t
    );

    RAISE NOTICE 'applied private (deny-all) RLS: %', t;
  END LOOP;
END $$;


-- ------------------------------------------------------------
-- 4. ビューへの SELECT 権限付与（存在するビューのみ）
--    ビュー自体は RLS 対象外。所有者権限で土台テーブルを読む。
-- ------------------------------------------------------------

DO $$
DECLARE
  v text;
  views text[] := ARRAY[
    'vw_posted_dmm_items',
    'vw_posted_dmm_genres',
    'vw_posted_dmm_makers',
    'vw_posted_dmm_series',
    'vw_posted_dmm_items_campaign',
    'vw_new_item_counts',
    'vw_genre_last_updated'
  ];
BEGIN
  FOREACH v IN ARRAY views LOOP
    IF to_regclass(format('public.%I', v)) IS NULL THEN
      RAISE NOTICE 'skip view (not found): %', v;
      CONTINUE;
    END IF;

    EXECUTE format('GRANT SELECT ON public.%I TO anon, authenticated', v);
  END LOOP;
END $$;


-- ------------------------------------------------------------
-- 5. Storage (dmm-images2): 公開読み取りポリシー
--    プロジェクトによっては storage.objects の所有権の関係で
--    migration から作成できないため、失敗時は NOTICE を出して続行する。
--    （その場合はダッシュボード > Storage > Policies から手動作成）
-- ------------------------------------------------------------

DO $$
BEGIN
  DROP POLICY IF EXISTS "public_read_images" ON storage.objects;
  CREATE POLICY "public_read_images"
    ON storage.objects
    FOR SELECT TO anon, authenticated
    USING (bucket_id = 'dmm-images2');
  RAISE NOTICE 'applied storage policy: dmm-images2';
EXCEPTION
  WHEN insufficient_privilege THEN
    RAISE NOTICE 'skip storage policy (insufficient privilege): create it from the dashboard';
END $$;
