-- ============================================================
-- SNS (X) 投稿キュー
-- scripts/sns/post_new_content_to_x.py が service_role で処理する
-- ============================================================

create table if not exists public.sns_post_queue (
  id bigserial primary key,
  content_type text not null check (content_type in ('actress', 'photo', 'videoa', 'comic', 'digital_doujin')),
  content_id text not null,
  title text not null,
  body text,
  image_url text,
  page_path text not null,
  status text not null default 'pending'
    check (status in ('pending', 'posted', 'skipped', 'error')),
  x_tweet_id text,
  error_message text,
  created_at timestamptz not null default now(),
  posted_at timestamptz
);

create index if not exists sns_post_queue_status_created_idx
  on public.sns_post_queue (status, created_at);

create unique index if not exists sns_post_queue_unique_pending_idx
  on public.sns_post_queue (content_type, content_id)
  where status = 'pending';

alter table public.sns_post_queue enable row level security;

drop policy if exists "public_read" on public.sns_post_queue;
drop policy if exists "public_insert" on public.sns_post_queue;
drop policy if exists "public_update" on public.sns_post_queue;
drop policy if exists "public_delete" on public.sns_post_queue;

-- anon / authenticated にはポリシーを付けない（service_role のみ）
comment on table public.sns_post_queue is
  'X API 自動投稿用キュー。アプリ公開APIからは参照しない。';
