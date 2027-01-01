-- First-login Privacy + User Agreement acceptance (applied via Neon).
create table if not exists public.agreement_acceptances(user_id text not null, version text not null, accepted_at timestamptz not null default now(), primary key(user_id,version));
alter table public.agreement_acceptances enable row level security;
create or replace function public.agreements_accepted(p_version text) returns boolean language sql stable security definer set search_path=public as $$ select exists(select 1 from public.agreement_acceptances where user_id=auth.user_id() and version=p_version) $$;
create or replace function public.accept_agreements(p_version text) returns boolean language plpgsql security definer set search_path=public as $$ begin if auth.user_id() is null then raise exception 'Please sign in first'; end if; insert into public.agreement_acceptances(user_id,version) values(auth.user_id(),p_version) on conflict do nothing; return true; end $$;
grant execute on function public.agreements_accepted(text), public.accept_agreements(text) to authenticated;
