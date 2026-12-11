-- DGX HQ database: tables + row level security.
-- Run once in Supabase > SQL Editor. Safe to re-run (drops policies before creating).

create extension if not exists pgcrypto;

-- ---------- tables ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  role text not null default 'editor' check (role in ('admin','editor','client')),
  status text not null default 'pending' check (status in ('pending','active','declined')),
  name text not null default '',
  code text unique,
  client_id uuid,
  gender text default '',
  rate int default 0,
  skills text[] default '{}',
  auto_on boolean default false,
  auto_every int default 3,
  last_auto timestamptz,
  portfolio text default '',
  created_at timestamptz default now()
);

create table if not exists public.clients (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  niche text default 'General',
  plan text default 'Custom plan',
  email text,
  since timestamptz default now()
);
alter table public.profiles drop constraint if exists profiles_client_fk;
alter table public.profiles add constraint profiles_client_fk foreign key (client_id) references public.clients(id) on delete set null;

create table if not exists public.client_editors (
  client_id uuid references public.clients(id) on delete cascade,
  editor_id uuid references public.profiles(id) on delete cascade,
  primary key (client_id, editor_id)
);

create sequence if not exists public.video_seq start 100;
create sequence if not exists public.editor_seq start 1;

create table if not exists public.videos (
  id uuid primary key default gen_random_uuid(),
  code text not null default ('DGX' || nextval('public.video_seq')),
  client_id uuid not null references public.clients(id) on delete cascade,
  title text not null,
  format text default 'Reel',
  stage text not null default 'pool' check (stage in ('pool','editing','qc','client','delivered')),
  editor_id uuid references public.profiles(id) on delete set null,
  due timestamptz default (now() + interval '2 days'),
  created timestamptz default now(),
  claimed_at timestamptz,
  sent_version int default 0,
  sent_at timestamptz,
  delivered timestamptz,
  revisions int default 0
);

create table if not exists public.versions (
  id uuid primary key default gen_random_uuid(),
  video_id uuid not null references public.videos(id) on delete cascade,
  v int not null,
  kind text not null check (kind in ('drive','frameio','file')),
  url text not null,
  name text,
  by uuid references public.profiles(id),
  at timestamptz default now()
);

create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  video_id uuid not null references public.videos(id) on delete cascade,
  v int not null,
  t numeric,
  text text not null,
  by uuid references public.profiles(id),
  at timestamptz default now(),
  internal boolean default false,
  tag text default 'note' check (tag in ('note','changes','fixed')),
  resolved boolean default false,
  drawing jsonb
);

create table if not exists public.updates (
  id uuid primary key default gen_random_uuid(),
  editor_id uuid not null references public.profiles(id) on delete cascade,
  video_id uuid references public.videos(id) on delete set null,
  text text not null,
  kind text default 'reply',
  at timestamptz default now()
);

create table if not exists public.alarms (
  id uuid primary key default gen_random_uuid(),
  editor_id uuid not null references public.profiles(id) on delete cascade,
  by text not null,
  status text not null default 'ringing' check (status in ('ringing','answered')),
  reply text,
  at timestamptz default now(),
  answered_at timestamptz
);

create table if not exists public.jobs (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  type text default 'Freelance',
  pay text default '',
  about text default '',
  open boolean default true,
  at timestamptz default now()
);

create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  job_id uuid references public.jobs(id) on delete set null,
  name text not null,
  email text not null,
  portfolio text not null,
  skills text default '',
  rate text default '',
  status text default 'new' check (status in ('new','trial','approved','rejected')),
  at timestamptz default now()
);

create table if not exists public.payouts (
  id uuid primary key default gen_random_uuid(),
  editor_id uuid not null references public.profiles(id) on delete cascade,
  video_id uuid references public.videos(id) on delete set null,
  amount int default 0,
  status text default 'owed' check (status in ('owed','paid')),
  at timestamptz default now()
);

-- ---------- helpers ----------
create or replace function public.my_role() returns text language sql stable security definer set search_path = public as
$$ select role from public.profiles where id = auth.uid() and status = 'active' $$;
create or replace function public.is_admin() returns boolean language sql stable security definer set search_path = public as
$$ select coalesce((select role = 'admin' from public.profiles where id = auth.uid() and status = 'active'), false) $$;
create or replace function public.my_client() returns uuid language sql stable security definer set search_path = public as
$$ select client_id from public.profiles where id = auth.uid() and status = 'active' and role = 'client' $$;
create or replace function public.on_team(c uuid) returns boolean language sql stable security definer set search_path = public as
$$ select exists(select 1 from public.client_editors ce join public.profiles p on p.id = ce.editor_id where ce.client_id = c and ce.editor_id = auth.uid() and p.status = 'active') $$;
create or replace function public.can_see_video(vid uuid) returns boolean language sql stable security definer set search_path = public as
$$ select exists(select 1 from public.videos v where v.id = vid and (
     public.is_admin()
     or (public.my_role() = 'editor' and (v.editor_id = auth.uid() or (v.stage = 'pool' and public.on_team(v.client_id))))
     or (public.my_role() = 'client' and v.client_id = public.my_client())
   )) $$;

create or replace function public.raw_role() returns text language sql stable security definer set search_path = public as
$$ select role from public.profiles where id = auth.uid() $$;
create or replace function public.raw_status() returns text language sql stable security definer set search_path = public as
$$ select status from public.profiles where id = auth.uid() $$;

-- new auth user -> pending profile (role can never be admin from sign-up)
create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
declare r text := coalesce(new.raw_user_meta_data->>'role', 'editor'); cid uuid;
begin
  if r not in ('editor','client') then r := 'editor'; end if;
  if r = 'client' then
    insert into public.clients(name, niche, email) values (coalesce(new.raw_user_meta_data->>'business', new.raw_user_meta_data->>'name', 'New client'), coalesce(new.raw_user_meta_data->>'niche','General'), new.email) returning id into cid;
  end if;
  insert into public.profiles(id, email, role, status, name, client_id, portfolio)
  values (new.id, new.email, r, 'pending', coalesce(new.raw_user_meta_data->>'name', split_part(new.email,'@',1)), cid, coalesce(new.raw_user_meta_data->>'portfolio',''));
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

-- admin approves an editor: gives the next DGX ID
create or replace function public.approve_profile(pid uuid) returns text language plpgsql security definer set search_path = public as $$
declare c text; r text;
begin
  if not public.is_admin() then raise exception 'not allowed'; end if;
  select role into r from public.profiles where id = pid;
  if r = 'editor' then
    c := 'DGX-' || lpad(nextval('public.editor_seq')::text, 3, '0');
    update public.profiles set status = 'active', code = coalesce(code, c) where id = pid;
  else
    update public.profiles set status = 'active' where id = pid;
  end if;
  return c;
end $$;

-- ---------- row level security ----------
alter table public.profiles enable row level security;
alter table public.clients enable row level security;
alter table public.client_editors enable row level security;
alter table public.videos enable row level security;
alter table public.versions enable row level security;
alter table public.comments enable row level security;
alter table public.updates enable row level security;
alter table public.alarms enable row level security;
alter table public.jobs enable row level security;
alter table public.applications enable row level security;
alter table public.payouts enable row level security;

do $$ declare p record; begin
  for p in select policyname, tablename from pg_policies where schemaname = 'public' loop
    execute format('drop policy if exists %I on public.%I', p.policyname, p.tablename);
  end loop;
end $$;

-- profiles: admins everything; everyone reads their own; active users can see names/ids of people they work with
create policy admin_all on public.profiles for all using (public.is_admin()) with check (public.is_admin());
create policy self_read on public.profiles for select using (id = auth.uid());
create policy team_read on public.profiles for select using (public.my_role() is not null and role = 'editor' and status = 'active');
create policy self_update on public.profiles for update using (id = auth.uid()) with check (id = auth.uid() and role = public.raw_role() and status = public.raw_status());

create policy admin_all on public.clients for all using (public.is_admin()) with check (public.is_admin());
create policy client_read on public.clients for select using (id = public.my_client() or public.on_team(id));

create policy admin_all on public.client_editors for all using (public.is_admin()) with check (public.is_admin());
create policy editor_read on public.client_editors for select using (editor_id = auth.uid());

create policy admin_all on public.videos for all using (public.is_admin()) with check (public.is_admin());
create policy read_visible on public.videos for select using (public.can_see_video(id));
create policy editor_claim on public.videos for update using (public.my_role() = 'editor' and (editor_id = auth.uid() or (stage = 'pool' and public.on_team(client_id)))) with check (editor_id = auth.uid() and stage in ('editing','qc'));
create policy client_request on public.videos for insert with check (public.my_role() = 'client' and client_id = public.my_client() and stage = 'pool' and editor_id is null);
create policy client_decide on public.videos for update using (public.my_role() = 'client' and client_id = public.my_client() and stage = 'client') with check (client_id = public.my_client() and stage in ('editing','delivered'));

create policy admin_all on public.versions for all using (public.is_admin()) with check (public.is_admin());
create policy read_visible on public.versions for select using (public.can_see_video(video_id) and (public.my_role() <> 'client' or v <= (select sent_version from public.videos where id = video_id)));
create policy editor_upload on public.versions for insert with check (public.my_role() = 'editor' and by = auth.uid() and exists(select 1 from public.videos where id = video_id and editor_id = auth.uid()));

create policy admin_all on public.comments for all using (public.is_admin()) with check (public.is_admin());
create policy read_visible on public.comments for select using (public.can_see_video(video_id) and (public.my_role() <> 'client' or internal = false));
create policy write_own on public.comments for insert with check (by = auth.uid() and public.can_see_video(video_id) and (public.my_role() <> 'client' or internal = false));
create policy editor_resolve on public.comments for update using (public.my_role() = 'editor' and exists(select 1 from public.videos where id = video_id and editor_id = auth.uid()));

create policy admin_all on public.updates for all using (public.is_admin()) with check (public.is_admin());
create policy editor_own on public.updates for all using (editor_id = auth.uid()) with check (editor_id = auth.uid() and public.my_role() = 'editor');
create policy client_read on public.updates for select using (public.my_role() = 'client' and video_id is not null and exists(select 1 from public.videos where id = video_id and client_id = public.my_client()));

create policy admin_all on public.alarms for all using (public.is_admin()) with check (public.is_admin());
create policy editor_own on public.alarms for select using (editor_id = auth.uid());
create policy editor_answer on public.alarms for update using (editor_id = auth.uid()) with check (editor_id = auth.uid() and status = 'answered');
create policy editor_auto on public.alarms for insert with check (editor_id = auth.uid() and by = 'auto');

create policy admin_all on public.jobs for all using (public.is_admin()) with check (public.is_admin());
create policy public_read on public.jobs for select using (open = true);

create policy admin_all on public.applications for all using (public.is_admin()) with check (public.is_admin());
create policy anyone_apply on public.applications for insert with check (status = 'new');

create policy admin_all on public.payouts for all using (public.is_admin()) with check (public.is_admin());
create policy editor_own on public.payouts for select using (editor_id = auth.uid());

grant usage on schema public to anon, authenticated;
grant select on public.jobs to anon;
grant insert on public.applications to anon;
grant all on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;
grant execute on function public.approve_profile(uuid) to authenticated;

-- live updates for the alarm and feed
do $$ begin
  begin alter publication supabase_realtime add table public.alarms; exception when others then null; end;
  begin alter publication supabase_realtime add table public.updates; exception when others then null; end;
  begin alter publication supabase_realtime add table public.videos; exception when others then null; end;
  begin alter publication supabase_realtime add table public.comments; exception when others then null; end;
  begin alter publication supabase_realtime add table public.versions; exception when others then null; end;
end $$;

-- after Rohit and Jashan sign up once, make them admins:
-- update public.profiles set role = 'admin', status = 'active' where email in ('ROHIT_EMAIL', 'JASHAN_EMAIL');

-- 11 Dec 2026: proof for approval (clients: social + proof of business; editors: social + portfolio)
alter table public.profiles add column if not exists social text default '';
alter table public.profiles add column if not exists proof text default '';
alter table public.clients add column if not exists social text default '';
alter table public.clients add column if not exists proof text default '';
alter table public.applications add column if not exists social text default '';
-- handle_new_user() was replaced to copy meta 'social' and 'proof' into clients and profiles.
