-- Member dashboard: loyalty points, badges, floor-plan counter; admin edit functions.
create table if not exists public.member_extras(member_id uuid primary key, points integer not null default 0, floor_plans integer not null default 0, badges jsonb not null default '[]'::jsonb, last_visit date, updated_at timestamptz not null default now());
alter table public.member_extras enable row level security;
create policy member_extras_admin on public.member_extras for all to authenticated using (is_admin()) with check (is_admin());
grant select,insert,update,delete on public.member_extras to authenticated;
-- Functions (member_uuid_of, trg_download_points + trigger book_downloads_points on book_downloads,
-- my_dashboard(), admin_get_dash(uuid), admin_set_dash(uuid,int,int,jsonb)) were created in Neon on 2027-01-02;
-- see Neon SQL history for their bodies.
