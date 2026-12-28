-- Backstage console security and the public read-only window for the website.
alter table public.media add column if not exists data_url text;

create table if not exists public.admins(user_id text primary key, email text, added_at timestamptz default now());
create or replace function public.is_admin() returns boolean language sql stable security definer set search_path=public as
$$ select exists(select 1 from public.admins where user_id = auth.user_id()) $$;
create or replace function public.claim_admin() returns boolean language plpgsql security definer set search_path=public as
$$ begin
  if auth.user_id() is null or exists(select 1 from public.admins) then return false; end if;
  insert into public.admins(user_id) values (auth.user_id()); return true;
end $$;

alter table public.admins enable row level security;
drop policy if exists admins_self on public.admins;
create policy admins_self on public.admins for select to authenticated using (user_id = auth.user_id());

do $$ declare t text; begin
  foreach t in array array['users','user_categories','member_categories','token_ledger','posts','media','post_media','taxonomies','post_taxonomies','benefits','category_benefits'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists %I on public.%I', t||'_admin', t);
    execute format('create policy %I on public.%I for all to authenticated using (public.is_admin()) with check (public.is_admin())', t||'_admin', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
  end loop;
end $$;
grant select on public.admins to authenticated;
grant execute on function public.is_admin(), public.claim_admin() to authenticated;
grant usage on all sequences in schema public to authenticated;
alter view public.member_accounts set (security_invoker = true);
alter view public.token_balances set (security_invoker = true);
grant select on public.member_accounts, public.token_balances to authenticated;

-- Public website: published articles and their images only. No member data.
grant usage on schema public to anonymous;
grant select (id, slug, title, excerpt, body_html, status, featured_media, published_at) on public.posts to anonymous;
grant select (id, title, alt_text, mime_type, legacy_url, data_url) on public.media to anonymous;
grant select on public.taxonomies, public.post_taxonomies to anonymous;
drop policy if exists posts_public on public.posts;
create policy posts_public on public.posts for select to anonymous using (status = 'published');
drop policy if exists media_public on public.media;
create policy media_public on public.media for select to anonymous using (true);
drop policy if exists taxonomies_public on public.taxonomies;
create policy taxonomies_public on public.taxonomies for select to anonymous using (true);
drop policy if exists post_taxonomies_public on public.post_taxonomies;
create policy post_taxonomies_public on public.post_taxonomies for select to anonymous using (true);
