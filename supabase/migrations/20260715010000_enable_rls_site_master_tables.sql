-- ============================================================
-- 追加テーブルの RLS 有効化
--
-- 対象:
--   mst_floor, mst_service, mst_site  … 公開マスタ（SELECT のみ）
--   dmm_raw_reviews                   … 生レビュー（バッチ専用、anon 拒否）
--
-- 前提: DB アクセスは service_role 経由のため、RLS 有効化後も
--       アプリ・バッチの動作は変わらない。
-- ============================================================

DO $$
DECLARE
  t text;
  public_read_tables text[] := ARRAY[
    'mst_floor',
    'mst_service',
    'mst_site'
  ];
  private_tables text[] := ARRAY[
    'dmm_raw_reviews'
  ];
BEGIN
  -- 既存ポリシー削除
  FOREACH t IN ARRAY public_read_tables || private_tables LOOP
    IF to_regclass(format('public.%I', t)) IS NULL THEN
      RAISE NOTICE 'skip (not found): %', t;
      CONTINUE;
    END IF;

    EXECUTE format('DROP POLICY IF EXISTS "public_read"   ON public.%I', t);
    EXECUTE format('DROP POLICY IF EXISTS "public_insert" ON public.%I', t);
    EXECUTE format('DROP POLICY IF EXISTS "public_update" ON public.%I', t);
    EXECUTE format('DROP POLICY IF EXISTS "public_delete" ON public.%I', t);
  END LOOP;

  -- 公開マスタ: RLS ON + SELECT ポリシー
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
    EXECUTE format('REVOKE INSERT, UPDATE, DELETE ON public.%I FROM anon, authenticated', t);

    RAISE NOTICE 'applied public_read policy: %', t;
  END LOOP;

  -- 生レビュー: RLS ON のみ（ポリシーなし = anon 全拒否）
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
