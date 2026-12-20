-- Neighborhood Learning Fund: database schema
-- Run in the Supabase SQL editor (Project > SQL Editor > New query).
-- Row level security is on with no public policies: only the server (service role key) reads or writes.

create table if not exists donors (
  id bigint generated always as identity primary key,
  sequence bigint generated always as identity,
  first_name text not null,
  last_name text not null,
  email text not null,
  address jsonb,
  donor_number text unique,           -- filled once the IRS donor-number format is implemented
  created_at timestamptz not null default now(),
  unique (email, first_name, last_name)
);

create table if not exists donations (
  id bigint generated always as identity primary key,
  donor_id bigint not null references donors(id),
  stripe_session_id text unique not null,
  stripe_payment_intent text,
  amount_cents integer not null check (amount_cents > 0),
  payment_method text,                -- us_bank_account or card
  status text not null default 'pending' check (status in ('pending','paid','failed','refunded')),
  tax_year integer not null,
  intends_credit boolean not null,    -- donor confirmed the gift is meant to qualify for the 25F credit
  no_designation boolean not null,    -- donor confirmed the gift is not for a particular student
  created_at timestamptz not null default now(),
  paid_at timestamptz
);

create table if not exists family_interest (
  id bigint generated always as identity primary key,
  parent_name text not null,
  email text not null,
  phone text,
  county text not null,
  children integer not null check (children between 1 and 12),
  grades text,
  school_type text,
  services text[],
  language text,
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists provider_interest (
  id bigint generated always as identity primary key,
  business_name text not null,
  contact_name text not null,
  email text not null,
  website text,
  services text,
  counties text,
  attests_screening boolean not null,
  created_at timestamptz not null default now()
);

create table if not exists waitlist (
  id bigint generated always as identity primary key,
  email text not null unique,
  created_at timestamptz not null default now()
);

alter table donors enable row level security;
alter table donations enable row level security;
alter table family_interest enable row level security;
alter table provider_interest enable row level security;
alter table waitlist enable row level security;

-- Year-end totals per donor (for the January 31 acknowledgments).
create or replace view donor_year_totals with (security_invoker = true) as
select d.id as donor_id, d.first_name, d.last_name, d.email, d.donor_number,
       dn.tax_year, sum(dn.amount_cents) / 100.0 as total_dollars
from donors d join donations dn on dn.donor_id = d.id
where dn.status = 'paid' and dn.intends_credit
group by d.id, dn.tax_year;

-- 90 percent test helper: total qualified contributions received this year.
create or replace view contributions_by_year with (security_invoker = true) as
select tax_year, sum(amount_cents) / 100.0 as total_dollars, count(*) as gifts
from donations where status = 'paid'
group by tax_year;

-- Nothing is readable from the browser: only the server's service role key touches these.
revoke all on donors, donations, family_interest, provider_interest, waitlist,
  donor_year_totals, contributions_by_year from anon, authenticated;

-- Backfill once formatDonorNumber() is implemented (example; replace with the IRS format):
-- update donors set donor_number = '<EIN>-2027-' || lpad(sequence::text, 6, '0') where donor_number is null;
