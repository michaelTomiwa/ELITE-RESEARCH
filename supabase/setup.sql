-- Run once in Supabase → SQL Editor, AFTER `npm run db:push` has created the tables.
--
-- 1) Lock every table. The app talks to Postgres directly from the server (DATABASE_URL),
--    so the public anon/REST API must never see these tables. RLS with no policies = deny all
--    for anon/authenticated roles; the server's postgres role bypasses RLS.
do $$
declare t text;
begin
  foreach t in array array['users','otp_codes','experts','requests','request_events','milestones',
    'messages','files','payments','payment_items','reviews','notifications','documents','document_access','referral_earnings']
  loop
    execute format('alter table public.%I enable row level security', t);
  end loop;
end $$;

-- 2) Private bucket for workspace files, store documents, previews and buyer-stamped copies (50 MB cap).
insert into storage.buckets (id, name, public, file_size_limit)
values ('elite-files', 'elite-files', false, 52428800)
on conflict (id) do nothing;
