-- =====================================================================
-- ALEX GRUIA TATTOO — schema Supabase. Rulează tot în SQL Editor.
-- =====================================================================

-- 1) Admini ------------------------------------------------------------
create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table public.admins enable row level security;
create policy "admin reads own row" on public.admins
  for select using (user_id = auth.uid());

create or replace function public.is_admin()
returns boolean language sql security definer set search_path = public stable as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- 2) Disponibilitate (PRIVAT: nume client, note) -----------------------
create table if not exists public.availability (
  date date primary key,
  status text not null check (status in ('available','booked','unavailable','pending')),
  client_name text check (char_length(client_name) <= 120),
  appointment_time text check (char_length(appointment_time) <= 40),
  notes text check (char_length(notes) <= 2000),
  updated_at timestamptz not null default now(),
  check (date between date '2027-01-01' and date '2027-12-31')
);
alter table public.availability enable row level security;
create policy "admin manages availability" on public.availability
  for all using (public.is_admin()) with check (public.is_admin());

-- 3) Disponibilitate PUBLICĂ (doar data + status, fără date private) ---
create table if not exists public.availability_public (
  date date primary key,
  status text not null check (status in ('available','booked','unavailable','pending'))
);
alter table public.availability_public enable row level security;
create policy "anyone reads public availability" on public.availability_public
  for select using (true);

create or replace function public.touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end; $$;
drop trigger if exists availability_touch on public.availability;
create trigger availability_touch before update on public.availability
  for each row execute function public.touch_updated_at();

create or replace function public.sync_public_availability()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'DELETE' then
    delete from public.availability_public where date = old.date;
    return old;
  else
    insert into public.availability_public(date, status) values (new.date, new.status)
    on conflict (date) do update set status = excluded.status;
    return new;
  end if;
end; $$;
drop trigger if exists availability_sync on public.availability;
create trigger availability_sync after insert or update or delete on public.availability
  for each row execute function public.sync_public_availability();

-- 4) Cereri de programare (inserate doar de server, citite doar de admin)
create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  full_name text not null check (char_length(full_name) between 2 and 100),
  email text not null check (char_length(email) <= 200),
  instagram text check (char_length(instagram) <= 40),
  description text not null check (char_length(description) between 10 and 2000),
  preferred_date date,
  placement text check (char_length(placement) <= 100),
  size text check (char_length(size) <= 100),
  reference_path text,
  status text not null default 'new' check (status in ('new','contacted','archived'))
);
alter table public.inquiries enable row level security;
create policy "admin manages inquiries" on public.inquiries
  for all using (public.is_admin()) with check (public.is_admin());

-- 5) Galerie ---------------------------------------------------------
create table if not exists public.gallery_images (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  title text check (char_length(title) <= 120),
  category text not null check (category in ('Black & Grey','Realism','Fine Line','Custom Designs','Detailed Work')),
  image_path text not null,
  sort_order int not null default 0
);
alter table public.gallery_images enable row level security;
create policy "anyone reads gallery" on public.gallery_images for select using (true);
create policy "admin manages gallery" on public.gallery_images
  for all using (public.is_admin()) with check (public.is_admin());

-- 6) Storage ---------------------------------------------------------
insert into storage.buckets (id, name, public) values ('gallery', 'gallery', true)
  on conflict (id) do nothing;
insert into storage.buckets (id, name, public) values ('references', 'references', false)
  on conflict (id) do nothing;

create policy "admin manages gallery files" on storage.objects
  for all using (bucket_id = 'gallery' and public.is_admin())
  with check (bucket_id = 'gallery' and public.is_admin());
create policy "admin manages reference files" on storage.objects
  for all using (bucket_id = 'references' and public.is_admin())
  with check (bucket_id = 'references' and public.is_admin());

-- 7) Realtime --------------------------------------------------------
alter publication supabase_realtime add table public.availability_public;
alter publication supabase_realtime add table public.availability;
alter publication supabase_realtime add table public.inquiries;

-- 8) DUPĂ ce creezi userul în Authentication → Users, rulează (cu emailul tău):
-- insert into public.admins (user_id) select id from auth.users where email = 'EMAILUL_TAU@exemplu.com';
