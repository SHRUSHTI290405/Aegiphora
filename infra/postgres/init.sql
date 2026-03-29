create table if not exists audit_log (
  id bigserial primary key,
  event_type text not null,
  actor text,
  detail jsonb not null,
  created_at timestamptz default now()
);

create table if not exists incidents (
  id text primary key,
  severity text not null,
  status text not null,
  asset text not null,
  payload jsonb not null,
  created_at timestamptz default now()
);

