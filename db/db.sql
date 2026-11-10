
DROP FUNCTION IF EXISTS get_access_ranking(integer, integer);


create or replace function get_access_ranking(
  days integer default 7,
  limit_count integer default 30
)
returns table (
  content_id text,
  count bigint,
  title text,
  service text,
  floor text,
  image_large_url text,
  price numeric,
  list_price numeric,
  review_average numeric,
  review_count integer,
  affiliate_url text,
  release_date date
)
language sql
as $$
  select
    h.item_id as content_id,
    count(*) as count,
    i.title,
    i.service,
    i.floor,
    i.image_large_url,
    i.price,
    i.list_price,
    i.review_average,
    i.review_count,
    i.affiliate_url,

    -- ★ release_date(text) → date（安全に変換）
    case
      when i.release_date ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$'
      then i.release_date::date
      else null
    end as release_date

  from trn_access_history h
  left join vw_posted_dmm_items i
    on i.content_id = h.item_id
  where h.accessed_at > now() - (days || ' days')::interval
  group by
    h.item_id,
    i.title,
    i.service,
    i.floor,
    i.image_large_url,
    i.price,
    i.list_price,
    i.review_average,
    i.review_count,
    i.affiliate_url,
    i.release_date
  order by count desc
  limit limit_count;
$$;


DROP FUNCTION IF EXISTS get_like_ranking(integer, integer);

create or replace function get_like_ranking(
    days integer default 7,
  limit_count integer default 30
)
returns table (
  content_id text,
  count bigint,
  title text,
  service text,
  floor text,
  image_large_url text,
  price numeric,
  list_price numeric,
  review_average numeric,
  review_count integer,
  affiliate_url text,
  release_date date
)
language sql
as $$
  select
    l.content_id,
    count(*) as count,
    i.title,
    i.service,
    i.floor,
    i.image_large_url,
    i.price,
    i.list_price,
    i.review_average,
    i.review_count,
    i.affiliate_url,

    -- 🔥 release_date(text) → date（安全に変換）
    case
      when i.release_date ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$'
      then i.release_date::date
      else null
    end as release_date

  from trn_likes l
  left join vw_posted_dmm_items i
    on i.content_id = l.content_id
  where l.created_at > now() - (days || ' days')::interval
  group by
    l.content_id,
    i.title,
    i.service,
    i.floor,
    i.image_large_url,
    i.price,
    i.list_price,
    i.review_average,
    i.review_count,
    i.affiliate_url,
    i.release_date
  order by count desc
  limit limit_count;
$$;


create table public.trn_campaigns (
  id uuid primary key default gen_random_uuid(),

  -- 表示用
  title text not null,
  description text,

  -- FANZA featureページ（utm_jdid付き）
  feature_url text not null,

  -- 表示対象サービス
  -- video / comic / digital_doujin / all
  service text not null default 'all',
  floor text not null default 'all',

  -- 表示制御
  priority int not null default 100,
  is_active boolean not null default true,

  -- 自動ON/OFF用期間
  start_at timestamptz not null,
  end_at timestamptz not null,

  -- 管理用
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create view vw_genre_last_updated as
select
  g.genre_id,
  g.service_code,
  g.floor_code,
  max(i.updated_at) as last_updated
from mst_genre_sort g
left join vw_posted_dmm_items i
  on i.genre_ids @> array[g.genre_id]
group by
  g.genre_id,
  g.service_code,
  g.floor_code;


-- ============================================================
-- 週次ジャンルランキング（バッチ投入・API 読み取り）
-- ============================================================
create table if not exists public.dmm_weekly_genre_rankings (
  service text not null,
  floor text not null,
  year int not null,
  week int not null,
  genre_id int not null,
  sort int not null,
  score numeric not null default 0,
  prev_sort int,
  rank_diff int,
  is_new boolean not null default false,
  genres_name text not null,
  genre_ruby text,
  items_json jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  primary key (service, floor, year, week, genre_id)
);

create index if not exists idx_weekly_genre_rankings_week_sort
  on public.dmm_weekly_genre_rankings (service, floor, year, week, sort);


-- ============================================================
-- ジャンル別アクセス集計（当サイト注目）
-- ============================================================
DROP FUNCTION IF EXISTS get_genre_access_ranking_service_floor(text, text, integer, integer);

create or replace function get_genre_access_ranking_service_floor(
  p_service text,
  p_floor text,
  p_days integer default 7,
  p_limit integer default 6
)
returns table (
  genre_id int,
  access_count bigint
)
language sql
as $$
  select
    g.genre_id,
    count(*) as access_count
  from trn_access_history h
  inner join vw_posted_dmm_items i
    on i.content_id = h.item_id
   and i.service = p_service
   and i.floor = p_floor
  cross join lateral unnest(i.genre_ids) as g(genre_id)
  where h.accessed_at > now() - (p_days || ' days')::interval
    and h.item_id is not null
    and h.item_id <> 'none'
  group by g.genre_id
  order by access_count desc
  limit p_limit;
$$;
-- Affiliate CTA click ranking + daily trend (excludes page display)

DROP FUNCTION IF EXISTS get_affiliate_click_ranking(integer, integer);
DROP FUNCTION IF EXISTS get_affiliate_click_daily_trend(integer, integer);

CREATE OR REPLACE FUNCTION get_affiliate_click_ranking(
  days integer DEFAULT 7,
  limit_count integer DEFAULT 30
)
RETURNS TABLE (
  content_id text,
  count bigint,
  prev_count bigint,
  rank integer,
  prev_rank integer,
  rank_diff integer,
  change_rate numeric,
  title text,
  service text,
  floor text,
  image_large_url text,
  price numeric,
  list_price numeric,
  review_average numeric,
  review_count integer,
  affiliate_url text,
  release_date date
)
LANGUAGE sql
STABLE
AS $$
  WITH bounds AS (
    SELECT
      now() AS now_ts,
      (days || ' days')::interval AS period
  ),
  current_counts AS (
    SELECT
      h.item_id,
      count(*)::bigint AS click_count
    FROM trn_access_history h
    CROSS JOIN bounds b
    WHERE h.access_type IN ('click', 'button_click')
      AND h.item_id IS NOT NULL
      AND h.item_id <> 'none'
      AND h.accessed_at > b.now_ts - b.period
      AND h.accessed_at <= b.now_ts
    GROUP BY h.item_id
  ),
  previous_counts AS (
    SELECT
      h.item_id,
      count(*)::bigint AS click_count
    FROM trn_access_history h
    CROSS JOIN bounds b
    WHERE h.access_type IN ('click', 'button_click')
      AND h.item_id IS NOT NULL
      AND h.item_id <> 'none'
      AND h.accessed_at > b.now_ts - (b.period * 2)
      AND h.accessed_at <= b.now_ts - b.period
    GROUP BY h.item_id
  ),
  current_ranked AS (
    SELECT
      item_id,
      click_count,
      row_number() OVER (ORDER BY click_count DESC, item_id)::integer AS rank
    FROM current_counts
  ),
  previous_ranked AS (
    SELECT
      item_id,
      click_count,
      row_number() OVER (ORDER BY click_count DESC, item_id)::integer AS rank
    FROM previous_counts
  )
  SELECT
    c.item_id AS content_id,
    c.click_count AS count,
    p.click_count AS prev_count,
    c.rank,
    p.rank AS prev_rank,
    CASE
      WHEN p.rank IS NULL THEN NULL
      ELSE (p.rank - c.rank)
    END AS rank_diff,
    CASE
      WHEN p.click_count IS NULL OR p.click_count = 0 THEN NULL
      ELSE round(
        ((c.click_count - p.click_count)::numeric / p.click_count) * 100,
        1
      )
    END AS change_rate,
    i.title,
    i.service,
    i.floor,
    i.image_large_url,
    i.price,
    i.list_price,
    i.review_average,
    i.review_count,
    i.affiliate_url,
    CASE
      WHEN i.release_date ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$'
      THEN i.release_date::date
      ELSE NULL
    END AS release_date
  FROM current_ranked c
  LEFT JOIN previous_ranked p ON p.item_id = c.item_id
  LEFT JOIN vw_posted_dmm_items i ON i.content_id = c.item_id
  ORDER BY c.rank
  LIMIT limit_count;
$$;

CREATE OR REPLACE FUNCTION get_affiliate_click_daily_trend(
  days integer DEFAULT 14,
  top_n integer DEFAULT 0
)
RETURNS TABLE (
  day date,
  content_id text,
  title text,
  click_count bigint
)
LANGUAGE sql
STABLE
AS $$
  WITH bounds AS (
    SELECT
      (timezone('Asia/Tokyo', now()))::date AS today_jst,
      greatest(days, 1) AS period_days,
      top_n AS top_limit
  ),
  day_series AS (
    SELECT (b.today_jst - (g.i || ' days')::interval)::date AS day
    FROM bounds b
    CROSS JOIN generate_series(0, (SELECT period_days - 1 FROM bounds)) AS g(i)
  ),
  top_items AS (
    SELECT
      h.item_id AS content_id,
      count(*)::bigint AS total_clicks
    FROM trn_access_history h
    CROSS JOIN bounds b
    WHERE h.access_type IN ('click', 'button_click')
      AND h.item_id IS NOT NULL
      AND h.item_id <> 'none'
      AND (timezone('Asia/Tokyo', h.accessed_at))::date >
          b.today_jst - b.period_days
      AND (timezone('Asia/Tokyo', h.accessed_at))::date <= b.today_jst
    GROUP BY h.item_id
    ORDER BY total_clicks DESC, h.item_id
    LIMIT (
      SELECT CASE
        WHEN top_limit IS NULL OR top_limit <= 0 THEN NULL
        ELSE top_limit
      END
      FROM bounds
    )
  ),
  daily_counts AS (
    SELECT
      (timezone('Asia/Tokyo', h.accessed_at))::date AS day,
      h.item_id AS content_id,
      count(*)::bigint AS click_count
    FROM trn_access_history h
    INNER JOIN top_items t ON t.content_id = h.item_id
    CROSS JOIN bounds b
    WHERE h.access_type IN ('click', 'button_click')
      AND (timezone('Asia/Tokyo', h.accessed_at))::date >
          b.today_jst - b.period_days
      AND (timezone('Asia/Tokyo', h.accessed_at))::date <= b.today_jst
    GROUP BY 1, 2
  )
  SELECT
    d.day,
    t.content_id,
    coalesce(i.title, t.content_id) AS title,
    coalesce(dc.click_count, 0)::bigint AS click_count
  FROM day_series d
  CROSS JOIN top_items t
  LEFT JOIN daily_counts dc
    ON dc.day = d.day AND dc.content_id = t.content_id
  LEFT JOIN vw_posted_dmm_items i ON i.content_id = t.content_id
  ORDER BY d.day ASC, t.total_clicks DESC, t.content_id;
$$;

GRANT EXECUTE ON FUNCTION get_affiliate_click_ranking(integer, integer) TO service_role;
GRANT EXECUTE ON FUNCTION get_affiliate_click_daily_trend(integer, integer) TO service_role;
