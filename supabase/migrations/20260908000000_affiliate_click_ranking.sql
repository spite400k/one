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
  top_n integer DEFAULT 5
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
      greatest(top_n, 1) AS top_limit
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
    LIMIT (SELECT top_limit FROM bounds)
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
