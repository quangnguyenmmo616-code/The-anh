create table if not exists user_progress (
  owner text primary key,
  payload text not null,
  updated_at timestamptz not null default now()
);
