-- A/B testing: site settings (the active version) and anonymous interaction events.
create table if not exists site_settings (
  key text primary key,
  value text not null,
  updated_at timestamptz not null default now()
);
insert into site_settings (key, value) values ('home_scroll_mode', 'test')
  on conflict (key) do nothing;

create table if not exists ab_events (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  experiment text not null,
  variant text not null check (variant in ('A', 'B')),
  mode text not null check (mode in ('test', 'A', 'B')),
  visitor_id text not null,
  event text not null,
  detail text,
  device text
);
create index if not exists ab_events_exp_idx on ab_events (experiment, variant, visitor_id);

alter table site_settings enable row level security;
alter table ab_events enable row level security;
revoke all on site_settings, ab_events from anon, authenticated;

-- One row per version: per-visitor outcomes, counted only while the 50/50 test was running.
create or replace function ab_stats(p_experiment text)
returns table (
  variant text, visitors bigint, avg_sections numeric, reached_end bigint,
  any_cta bigint, donate_cta bigint, families_cta bigint, signups bigint, median_seconds numeric
)
language sql stable
set search_path = public
as $$
  with v as (
    select variant, visitor_id,
      max(case when event = 'section' then detail::int end) as max_section,
      bool_or(event = 'end') as reached_end,
      bool_or(event = 'cta') as any_cta,
      bool_or(event = 'cta' and detail = 'donate') as donate_cta,
      bool_or(event = 'cta' and detail = 'families') as families_cta,
      bool_or(event = 'signup') as signup,
      max(case when event = 'time' then detail::int end) as secs
    from ab_events
    where experiment = p_experiment and mode = 'test'
    group by variant, visitor_id
    having bool_or(event = 'view')
  )
  select variant, count(*),
    round(avg(coalesce(max_section, 1)), 2),
    count(*) filter (where reached_end),
    count(*) filter (where any_cta),
    count(*) filter (where donate_cta),
    count(*) filter (where families_cta),
    count(*) filter (where signup),
    round((percentile_cont(0.5) within group (order by secs))::numeric, 0)
  from v group by variant order by variant;
$$;
revoke execute on function ab_stats(text) from public, anon, authenticated;
