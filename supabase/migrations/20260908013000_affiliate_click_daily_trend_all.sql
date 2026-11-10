-- Daily trend: top_n <= 0 means all works with clicks in the period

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
