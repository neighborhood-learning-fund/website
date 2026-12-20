-- Neighborhood Learning Fund: operations (email outbox, staff workflow, scholarships, provider payments).
-- Run once in the Supabase SQL editor after 001-003. Additive and safe to run again.
-- Every table keeps row level security on with no policies: only the server (service role key) reads or writes.

-------------------------------------------------------------------------------
-- 1. Email outbox. Every email the site would send is written here first.
--    Nothing leaves until RESEND_API_KEY is set and EMAIL_SENDING_ENABLED=true.
-------------------------------------------------------------------------------
create table if not exists email_outbox (
  id bigint generated always as identity primary key,
  to_email text not null,
  template text not null,
  subject text not null,
  html text not null,
  text_body text not null,
  dedupe_key text unique,                      -- the same event never queues twice
  status text not null default 'queued'
    check (status in ('queued','sending','sent','failed','cancelled')),
  attempts integer not null default 0,
  last_error text,
  provider_message_id text,
  related_table text,
  related_id bigint,
  created_at timestamptz not null default now(),
  sent_at timestamptz
);
create index if not exists email_outbox_status_idx on email_outbox (status, created_at);

-------------------------------------------------------------------------------
-- 2. Audit log. Every staff action is recorded with who did it.
-------------------------------------------------------------------------------
create table if not exists audit_log (
  id bigint generated always as identity primary key,
  actor text not null,
  action text not null,
  entity text not null,
  entity_id bigint,
  details jsonb,
  created_at timestamptz not null default now()
);
create index if not exists audit_log_entity_idx on audit_log (entity, entity_id);

-------------------------------------------------------------------------------
-- 3. Workflow columns on the existing intake tables.
-------------------------------------------------------------------------------
alter table family_interest add column if not exists status text not null default 'new';
alter table family_interest add column if not exists staff_notes text;
do $$ begin
  alter table family_interest add constraint family_interest_status_chk
    check (status in ('new','contacted','applied','archived'));
exception when duplicate_object then null; end $$;

alter table waitlist add column if not exists unsubscribed_at timestamptz;
alter table waitlist add column if not exists launch_notified_at timestamptz;

alter table provider_interest add column if not exists staff_notes text;
alter table provider_interest add column if not exists reviewed_by text;
alter table provider_interest add column if not exists reviewed_at timestamptz;

alter table providers add column if not exists contact_name text;
alter table providers add column if not exists contact_email text;
alter table providers add column if not exists portal_token_hash text unique;
alter table providers add column if not exists portal_token_created_at timestamptz;
alter table providers add column if not exists payment_setup_note text;   -- e.g. "ACH set up at bank 3/2027"; never account numbers
alter table providers add column if not exists staff_notes text;

-- Family applications: fuller review pipeline.
alter table family_applications drop constraint if exists family_applications_status_check;
do $$ begin
  alter table family_applications add constraint family_applications_status_check
    check (status in ('submitted','verification_requested','documents_received','eligible','ineligible',
                      'awarded','waitlisted','declined','withdrawn','verifying'));
exception when duplicate_object then null; end $$;
alter table family_applications add column if not exists staff_notes text;
alter table family_applications add column if not exists reviewed_by text;
alter table family_applications add column if not exists reviewed_at timestamptz;
alter table family_applications add column if not exists verification_token_hash text unique;
alter table family_applications add column if not exists verification_expires_at timestamptz;
alter table family_applications add column if not exists verification_requested_at timestamptz;
alter table family_applications add column if not exists documents_received_at timestamptz;
alter table family_applications add column if not exists verified_income numeric(12,2);
alter table family_applications add column if not exists verified_household_size integer;
alter table family_applications add column if not exists income_limit numeric(12,2);
alter table family_applications add column if not exists prior_recipient boolean not null default false;
alter table family_applications add column if not exists sibling_of_recipient boolean not null default false;
alter table family_applications add column if not exists disqualified_person boolean not null default false;
alter table family_applications add column if not exists lottery_number double precision not null default random();
alter table family_applications add column if not exists school_year text not null default '2027-28';
alter table family_applications add column if not exists decision_notified_at timestamptz;

-------------------------------------------------------------------------------
-- 4. Income verification uploads (private storage bucket, 10 MB per file).
-------------------------------------------------------------------------------
create table if not exists verification_documents (
  id bigint generated always as identity primary key,
  application_id bigint not null references family_applications(id) on delete cascade,
  storage_path text not null unique,
  original_name text not null,
  content_type text not null,
  size_bytes integer not null,
  uploaded_at timestamptz not null default now()
);
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('verification-docs', 'verification-docs', false, 10485760,
        array['application/pdf','image/jpeg','image/png','image/heic','image/heif'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-------------------------------------------------------------------------------
-- 5. Awards: one row per student per school year.
-------------------------------------------------------------------------------
create table if not exists awards (
  id bigint generated always as identity primary key,
  application_id bigint not null references family_applications(id),
  student_index integer not null,
  student_first_name text not null,
  grade text,
  school text,
  school_type text,
  provider_id bigint references providers(id),
  school_year text not null default '2027-28',
  amount_cents integer not null check (amount_cents > 0 and amount_cents <= 170000),
  status text not null default 'proposed'
    check (status in ('proposed','approved','active','closed','cancelled')),
  approved_by text,
  approved_at timestamptz,
  letter_sent_at timestamptz,
  letter_signed_at timestamptz,
  notes text,
  created_at timestamptz not null default now(),
  unique (application_id, student_index, school_year)
);

-------------------------------------------------------------------------------
-- 6. Provider invoices and payments.
-------------------------------------------------------------------------------
create table if not exists invoices (
  id bigint generated always as identity primary key,
  provider_id bigint not null references providers(id),
  period_month date not null,                              -- first day of the month billed
  status text not null default 'submitted'
    check (status in ('submitted','approved','rejected','paid','void')),
  total_cents integer not null default 0 check (total_cents >= 0),
  provider_note text,
  submitted_at timestamptz not null default now(),
  reviewed_by text,
  reviewed_at timestamptz,
  rejection_reason text,
  paid_at timestamptz,
  payment_reference text,                                  -- bank confirmation number or check number
  paid_by text
);
create index if not exists invoices_status_idx on invoices (status, submitted_at);

create table if not exists invoice_lines (
  id bigint generated always as identity primary key,
  invoice_id bigint not null references invoices(id) on delete cascade,
  award_id bigint not null references awards(id),
  session_date date not null,
  hours numeric(5,2) not null check (hours > 0 and hours <= 8),
  format text not null check (format in ('one_on_one','small_group')),
  rate_cents integer not null check (rate_cents > 0),
  amount_cents integer not null check (amount_cents > 0),
  description text
);

-------------------------------------------------------------------------------
-- 7. Operating expenses (for the 90 percent test) and year-end acknowledgments.
-------------------------------------------------------------------------------
create table if not exists expenses (
  id bigint generated always as identity primary key,
  spent_on date not null,
  category text not null check (category in ('fees','software','payment_processing','insurance','compensation','filing','other')),
  vendor text not null,
  description text,
  amount_cents integer not null check (amount_cents > 0),
  created_by text not null,
  created_at timestamptz not null default now()
);

create table if not exists acknowledgments (
  id bigint generated always as identity primary key,
  donor_id bigint not null references donors(id),
  tax_year integer not null,
  total_cents integer not null,
  donor_number text,
  generated_by text not null,
  generated_at timestamptz not null default now(),
  email_outbox_id bigint references email_outbox(id),
  unique (donor_id, tax_year)
);

alter table donations add column if not exists receipt_queued_at timestamptz;

-------------------------------------------------------------------------------
-- 8. Reporting views.
-------------------------------------------------------------------------------
-- Money committed and spent against each award.
create or replace view award_balances with (security_invoker = true) as
select a.id as award_id, a.amount_cents,
  coalesce(sum(l.amount_cents) filter (where i.status in ('submitted','approved','paid')), 0) as committed_cents,
  coalesce(sum(l.amount_cents) filter (where i.status = 'paid'), 0) as paid_cents,
  a.amount_cents - coalesce(sum(l.amount_cents) filter (where i.status in ('submitted','approved','paid')), 0) as remaining_cents
from awards a
left join invoice_lines l on l.award_id = a.id
left join invoices i on i.id = l.invoice_id
group by a.id;

-- The 90 percent test, by calendar year.
create or replace view ninety_percent_by_year with (security_invoker = true) as
with yrs as (
  select tax_year as yr from donations where status = 'paid'
  union select extract(year from paid_at)::int from invoices where status = 'paid'
  union select extract(year from spent_on)::int from expenses
),
c as (select tax_year as yr, sum(amount_cents) as contributions_cents from donations where status = 'paid' group by 1),
s as (select extract(year from paid_at)::int as yr, sum(total_cents) as scholarships_cents from invoices where status = 'paid' group by 1),
e as (select extract(year from spent_on)::int as yr, sum(amount_cents) as expenses_cents from expenses group by 1)
select yrs.yr as year,
  coalesce(c.contributions_cents,0) as contributions_cents,
  coalesce(s.scholarships_cents,0) as scholarships_cents,
  coalesce(e.expenses_cents,0) as expenses_cents
from yrs left join c on c.yr = yrs.yr left join s on s.yr = yrs.yr left join e on e.yr = yrs.yr
where yrs.yr is not null;

-------------------------------------------------------------------------------
-- 9. Lock everything down: no browser access, server only.
-------------------------------------------------------------------------------
alter table email_outbox enable row level security;
alter table audit_log enable row level security;
alter table verification_documents enable row level security;
alter table awards enable row level security;
alter table invoices enable row level security;
alter table invoice_lines enable row level security;
alter table expenses enable row level security;
alter table acknowledgments enable row level security;
revoke all on email_outbox, audit_log, verification_documents, awards, invoices, invoice_lines,
  expenses, acknowledgments, award_balances, ninety_percent_by_year from anon, authenticated;

-- Atomically claim queued emails for sending, so two senders never send the same email.
create or replace function claim_outbox(batch integer)
returns setof email_outbox
language sql
security invoker
as $$
  update email_outbox set status = 'sending', attempts = attempts + 1
  where id in (
    select id from email_outbox
    where status = 'queued' or (status = 'failed' and attempts < 5)
    order by created_at
    limit batch
    for update skip locked
  )
  returning *;
$$;
revoke all on function claim_outbox(integer) from anon, authenticated, public;
