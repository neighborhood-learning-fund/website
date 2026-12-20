-- Neighborhood Learning Fund: functions for the staff dashboard and provider portal.
-- Run once in the Supabase SQL editor after 004. Safe to run again.

-- 1. Emails stuck in "sending" (for example, the server stopped mid-send) are retried after 15 minutes.
alter table email_outbox add column if not exists claimed_at timestamptz;

create or replace function claim_outbox(batch integer)
returns setof email_outbox
language sql
security invoker
as $$
  update email_outbox set status = 'sending', attempts = attempts + 1, claimed_at = now()
  where id in (
    select id from email_outbox
    where (status = 'queued')
       or (status = 'failed' and attempts < 5)
       or (status = 'sending' and claimed_at < now() - interval '15 minutes' and attempts < 5)
    order by created_at
    limit batch
    for update skip locked
  )
  returning *;
$$;
revoke all on function claim_outbox(integer) from anon, authenticated, public;

-- 2. Reason shown to the family for an ineligible or declined decision.
alter table family_applications add column if not exists decision_reason text;

-- 3. Create an invoice and its lines in one transaction. Locks the awards being billed and
--    re-checks each balance, so two invoices submitted at once can never overspend a scholarship.
create or replace function create_invoice(p_provider bigint, p_period date, p_note text, p_lines jsonb)
returns bigint
language plpgsql
security invoker
as $$
declare
  inv_id bigint;
  total integer;
  r record;
begin
  if jsonb_typeof(p_lines) <> 'array' or jsonb_array_length(p_lines) = 0 then
    raise exception 'no lines';
  end if;

  -- Lock every award on this invoice, in id order, so concurrent invoices wait their turn.
  perform 1 from awards
   where id in (select (l->>'award_id')::bigint from jsonb_array_elements(p_lines) l)
   order by id for update;

  for r in
    select (l->>'award_id')::bigint as award_id, sum((l->>'amount_cents')::int) as cents
    from jsonb_array_elements(p_lines) l group by 1
  loop
    if not exists (select 1 from awards a where a.id = r.award_id and a.provider_id = p_provider and a.status = 'active') then
      raise exception 'award % is not active for this provider', r.award_id;
    end if;
    if (select remaining_cents from award_balances where award_id = r.award_id) < r.cents then
      raise exception 'award % does not have enough balance left', r.award_id;
    end if;
  end loop;

  -- The same student and date can't be billed twice (unless the earlier invoice was rejected or voided).
  if exists (
    select 1 from jsonb_array_elements(p_lines) l
    join invoice_lines il on il.award_id = (l->>'award_id')::bigint and il.session_date = (l->>'session_date')::date
    join invoices i on i.id = il.invoice_id and i.status in ('submitted','approved','paid')
  ) then
    raise exception 'a session on this invoice was already billed';
  end if;

  select coalesce(sum((l->>'amount_cents')::int), 0) into total from jsonb_array_elements(p_lines) l;

  insert into invoices (provider_id, period_month, provider_note, total_cents)
  values (p_provider, p_period, nullif(p_note, ''), total)
  returning id into inv_id;

  insert into invoice_lines (invoice_id, award_id, session_date, hours, format, rate_cents, amount_cents, description)
  select inv_id, (l->>'award_id')::bigint, (l->>'session_date')::date, (l->>'hours')::numeric,
         l->>'format', (l->>'rate_cents')::int, (l->>'amount_cents')::int, nullif(l->>'description', '')
  from jsonb_array_elements(p_lines) l;

  return inv_id;
end;
$$;
revoke all on function create_invoice(bigint, date, text, jsonb) from anon, authenticated, public;

-- 4. Approve a provider application into the directory, with its contact details, in one step.
create or replace function approve_provider_full(app_id bigint, p_borough text, p_neighborhood text, p_agreement_signed date)
returns bigint
language plpgsql
security invoker
as $$
declare
  new_id bigint;
  a provider_interest%rowtype;
begin
  select * into a from provider_interest where id = app_id for update;
  if not found then raise exception 'No application with id %', app_id; end if;
  if a.review_status = 'approved' then
    select id into new_id from providers where application_id = app_id;
    if new_id is not null then return new_id; end if;
  end if;
  new_id := approve_provider(app_id, p_borough, p_neighborhood);
  update providers set contact_name = a.contact_name, contact_email = a.email, agreement_signed_on = p_agreement_signed
   where id = new_id;
  return new_id;
end;
$$;
revoke all on function approve_provider_full(bigint, text, text, date) from anon, authenticated, public;

select 'migration 005 ok' as result;
