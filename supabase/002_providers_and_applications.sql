-- Neighborhood Learning Fund: provider directory and family applications.
-- Run once in the Supabase SQL editor after schema.sql. Safe to run again.

-- 1. Fuller provider applications (the website's /providers/apply form).
alter table provider_interest add column if not exists phone text;
alter table provider_interest add column if not exists address text;
alter table provider_interest add column if not exists boroughs text[];
alter table provider_interest add column if not exists subjects text[];
alter table provider_interest add column if not exists grades text[];
alter table provider_interest add column if not exists formats text[];
alter table provider_interest add column if not exists languages text;
alter table provider_interest add column if not exists tutor_count integer;
alter table provider_interest add column if not exists tutor_qualifications text;
alter table provider_interest add column if not exists rate_private_one_on_one numeric(8,2);
alter table provider_interest add column if not exists rate_private_group numeric(8,2);
alter table provider_interest add column if not exists has_insurance boolean;
alter table provider_interest add column if not exists sessions_outside_home boolean;
alter table provider_interest add column if not exists accepts_terms boolean;
alter table provider_interest add column if not exists review_status text not null default 'new'
  check (review_status in ('new','in_review','approved','declined'));

-- 2. Approved providers: the public directory families choose from.
create table if not exists providers (
  id bigint generated always as identity primary key,
  slug text unique not null,
  application_id bigint references provider_interest(id),
  name text not null,
  description text,
  borough text not null check (borough in ('Bronx','Brooklyn','Manhattan','Queens','Staten Island')),
  neighborhood text,
  address text,
  website text,
  phone text,
  subjects text[] not null default '{}',
  grades text[] not null default '{}',
  formats text[] not null default '{}',
  languages text,
  rate_one_on_one numeric(8,2) check (rate_one_on_one is null or rate_one_on_one <= 90),
  rate_group numeric(8,2) check (rate_group is null or rate_group <= 45),
  agreement_signed_on date,
  approved boolean not null default false,   -- only approved = true shows on the website
  accepting_students boolean not null default true,
  created_at timestamptz not null default now()
);

-- 3. Family applications with the family's provider choices.
create table if not exists family_applications (
  id bigint generated always as identity primary key,
  parent_name text not null,
  email text not null,
  phone text,
  address text not null,
  borough text not null,
  household_size integer not null check (household_size between 1 and 20),
  income_band text not null,                 -- self-reported; verified before any award
  language text,
  students jsonb not null,                   -- [{first_name, grade, school, school_type, subjects[]}]
  provider_choice_1 bigint references providers(id),
  provider_choice_2 bigint references providers(id),
  notes text,
  attests_true boolean not null,
  status text not null default 'submitted'
    check (status in ('submitted','verifying','awarded','waitlisted','declined')),
  created_at timestamptz not null default now()
);

alter table providers enable row level security;
alter table family_applications enable row level security;
revoke all on providers, family_applications from anon, authenticated;

-- 4. One-step approval: copies a reviewed application into the directory.
-- Usage in the SQL editor:  select approve_provider(12, 'Brooklyn', 'Park Slope');
create or replace function approve_provider(app_id bigint, p_borough text, p_neighborhood text default null)
returns bigint
language plpgsql
security invoker
as $$
declare
  a provider_interest%rowtype;
  new_id bigint;
  base_slug text;
begin
  select * into a from provider_interest where id = app_id;
  if not found then raise exception 'No application with id %', app_id; end if;
  base_slug := trim(both '-' from regexp_replace(lower(a.business_name), '[^a-z0-9]+', '-', 'g'));
  insert into providers (slug, application_id, name, description, borough, neighborhood, address, website, phone,
                         subjects, grades, formats, languages, rate_one_on_one, rate_group, approved)
  values (base_slug || '-' || app_id, a.id, a.business_name, a.services, p_borough, p_neighborhood, a.address,
          a.website, a.phone, coalesce(a.subjects,'{}'), coalesce(a.grades,'{}'), coalesce(a.formats,'{}'),
          a.languages, least(a.rate_private_one_on_one, 90), least(a.rate_private_group, 45), true)
  returning id into new_id;
  update provider_interest set review_status = 'approved' where id = app_id;
  return new_id;
end;
$$;
revoke all on function approve_provider(bigint, text, text) from anon, authenticated, public;
