-- ============================================================
-- Genre-axis ranking follow-ups:
-- 1) Materialized genre-item weekly rankings (genre_id based)
-- 2) Access / likes RPCs with optional genre_ids filter
-- ============================================================

-- 1) Materialized per-genre item weekly chart
create table if not exists public.dmm_weekly_genre_item_rankings (
  service text not null,
  floor text not null,
  year int not null,
  week int not null,
  genre_id int not null,
  rank int not null,
  content_id text not null,
  floor_rank int,
  is_new boolean not null default false,
  rank_diff int,
  created_at timestamptz not null default now(),
  primary key (service, floor, year, week, genre_id, content_id)
);

create index if not exists idx_weekly_genre_item_rankings_week_rank
  on public.dmm_weekly_genre_item_rankings (service, floor, year, week, genre_id, rank);

create index if not exists idx_weekly_genre_item_rankings_content
  on public.dmm_weekly_genre_item_rankings (content_id, service, floor, year desc, week desc);

alter table public.dmm_weekly_genre_item_rankings enable row level security;

drop policy if exists "Allow public read access" on public.dmm_weekly_genre_item_rankings;
create policy "Allow public read access"
  on public.dmm_weekly_genre_item_rankings
  for select
  using (true);

-- 2) Access / likes floor RPCs with optional p_genre_ids (OR overlap)

drop function if exists get_access_ranking_service_floor(text, text, integer, integer);
drop function if exists get_access_ranking_service_floor(text, text, integer, integer, integer[]);

create or replace function get_access_ranking_service_floor(
  p_service text,
  p_floor text,
  p_days integer default 7,
  p_limit integer default 30,
  p_genre_ids integer[] default null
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
  release_date date,
  genre_ids integer[]
)
language sql
stable
as $$
  select
    h.item_id as content_id,
    count(*)::bigint as count,
    i.title,
    i.service,
    i.floor,
    i.image_large_url,
    i.price,
    i.list_price,
    i.review_average,
    i.review_count,
    i.affiliate_url,
    case
      when i.release_date ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$'
      then i.release_date::date
      else null
    end as release_date,
    i.genre_ids
  from trn_access_history h
  inner join vw_posted_dmm_items i
    on i.content_id = h.item_id
   and i.service = p_service
   and i.floor = p_floor
  where h.accessed_at > now() - (p_days || ' days')::interval
    and h.item_id is not null
    and h.item_id <> 'none'
    and (
      p_genre_ids is null
      or cardinality(p_genre_ids) = 0
      or i.genre_ids && p_genre_ids
    )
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
    i.release_date,
    i.genre_ids
  order by count desc
  limit p_limit;
$$;

drop function if exists get_like_ranking_service_floor(text, text, integer, integer);
drop function if exists get_like_ranking_service_floor(text, text, integer, integer, integer[]);

create or replace function get_like_ranking_service_floor(
  p_service text,
  p_floor text,
  p_days integer default 7,
  p_limit integer default 30,
  p_genre_ids integer[] default null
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
  release_date date,
  genre_ids integer[]
)
language sql
stable
as $$
  select
    l.content_id,
    count(*)::bigint as count,
    i.title,
    i.service,
    i.floor,
    i.image_large_url,
    i.price,
    i.list_price,
    i.review_average,
    i.review_count,
    i.affiliate_url,
    case
      when i.release_date ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$'
      then i.release_date::date
      else null
    end as release_date,
    i.genre_ids
  from trn_likes l
  inner join vw_posted_dmm_items i
    on i.content_id = l.content_id
   and i.service = p_service
   and i.floor = p_floor
  where l.created_at > now() - (p_days || ' days')::interval
    and (
      p_genre_ids is null
      or cardinality(p_genre_ids) = 0
      or i.genre_ids && p_genre_ids
    )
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
    i.release_date,
    i.genre_ids
  order by count desc
  limit p_limit;
$$;

-- Global variants with optional genre_ids (multi-floor sites)
drop function if exists get_access_ranking(integer, integer);
drop function if exists get_access_ranking(integer, integer, integer[]);

create or replace function get_access_ranking(
  days integer default 7,
  limit_count integer default 30,
  p_genre_ids integer[] default null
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
  release_date date,
  genre_ids integer[]
)
language sql
stable
as $$
  select
    h.item_id as content_id,
    count(*)::bigint as count,
    i.title,
    i.service,
    i.floor,
    i.image_large_url,
    i.price,
    i.list_price,
    i.review_average,
    i.review_count,
    i.affiliate_url,
    case
      when i.release_date ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$'
      then i.release_date::date
      else null
    end as release_date,
    i.genre_ids
  from trn_access_history h
  inner join vw_posted_dmm_items i
    on i.content_id = h.item_id
  where h.accessed_at > now() - (days || ' days')::interval
    and h.item_id is not null
    and h.item_id <> 'none'
    and (
      p_genre_ids is null
      or cardinality(p_genre_ids) = 0
      or i.genre_ids && p_genre_ids
    )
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
    i.release_date,
    i.genre_ids
  order by count desc
  limit limit_count;
$$;

drop function if exists get_like_ranking(integer, integer);
drop function if exists get_like_ranking(integer, integer, integer[]);

create or replace function get_like_ranking(
  days integer default 7,
  limit_count integer default 30,
  p_genre_ids integer[] default null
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
  release_date date,
  genre_ids integer[]
)
language sql
stable
as $$
  select
    l.content_id,
    count(*)::bigint as count,
    i.title,
    i.service,
    i.floor,
    i.image_large_url,
    i.price,
    i.list_price,
    i.review_average,
    i.review_count,
    i.affiliate_url,
    case
      when i.release_date ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$'
      then i.release_date::date
      else null
    end as release_date,
    i.genre_ids
  from trn_likes l
  inner join vw_posted_dmm_items i
    on i.content_id = l.content_id
  where l.created_at > now() - (days || ' days')::interval
    and (
      p_genre_ids is null
      or cardinality(p_genre_ids) = 0
      or i.genre_ids && p_genre_ids
    )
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
    i.release_date,
    i.genre_ids
  order by count desc
  limit limit_count;
$$;
