-- Neighborhood Learning Fund: family confirmation of tutoring sessions.
-- A provider invoice can be approved only after the family of every student on it
-- confirms the sessions happened (by the emailed link, or recorded by staff from a written reply).

create table if not exists session_confirmations (
  id bigint generated always as identity primary key,
  invoice_id bigint not null references invoices(id) on delete cascade,
  award_id bigint not null references awards(id),
  token_hash text not null unique,                 -- only the hash of the emailed link is stored
  status text not null default 'pending'
    check (status in ('pending','confirmed','disputed')),
  method text check (method in ('family_link','staff_recorded')),
  family_note text,
  staff_note text,
  recorded_by text,
  responded_at timestamptz,
  created_at timestamptz not null default now(),
  unique (invoice_id, award_id)
);
create index if not exists session_confirmations_invoice_idx on session_confirmations (invoice_id);

alter table session_confirmations enable row level security;
revoke all on session_confirmations from anon, authenticated;
