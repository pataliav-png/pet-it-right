-- Pet It Right: message limits for the "Ask about your pet" chat.
-- Run this once in Supabase: Dashboard → SQL Editor → New query → paste → Run.
-- Only a daily count is stored. Questions, answers and IP addresses are never saved.

create table if not exists public.chat_usage (
  day date not null,
  visitor text not null,
  messages integer not null default 0,
  primary key (day, visitor)
);

-- No policies on purpose: website visitors cannot read or change this table.
alter table public.chat_usage enable row level security;

create or replace function public.count_chat_message(p_visitor text, p_visitor_limit integer, p_site_limit integer)
returns text
language plpgsql
security definer set search_path = ''
as $$
declare
  today date := (now() at time zone 'utc')::date;
  site_count integer;
  visitor_count integer;
begin
  -- One message is counted at a time, so the limits can't be passed by sending many at once.
  perform pg_advisory_xact_lock(hashtext('chat_usage'));
  delete from public.chat_usage where day < today - 1;

  select coalesce(sum(messages), 0) into site_count from public.chat_usage where day = today;
  select coalesce(max(messages), 0) into visitor_count from public.chat_usage where day = today and visitor = p_visitor;
  if visitor_count >= p_visitor_limit then return 'visitor'; end if;
  if site_count >= p_site_limit then return 'site'; end if;

  insert into public.chat_usage (day, visitor, messages) values (today, p_visitor, 1)
  on conflict (day, visitor) do update set messages = public.chat_usage.messages + 1;
  return 'ok';
end;
$$;

revoke all on function public.count_chat_message(text, integer, integer) from public, anon, authenticated;
grant execute on function public.count_chat_message(text, integer, integer) to service_role;
