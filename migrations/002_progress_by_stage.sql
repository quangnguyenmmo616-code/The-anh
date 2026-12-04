create table if not exists user_progress_by_stage (
  owner text not null,
  stage text not null,
  payload text not null,
  updated_at timestamptz not null default now(),
  primary key (owner, stage)
);

insert into user_progress_by_stage (owner, stage, payload, updated_at)
select owner, 'production', payload, updated_at
from user_progress
on conflict (owner, stage) do nothing;
