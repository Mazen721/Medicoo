create extension if not exists "pgcrypto";

create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null unique,
  role text not null check (role in ('patient', 'doctor', 'admin')),
  phone text,
  avatar_url text,
  created_at timestamptz not null default now()
);

create table if not exists public.doctors (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  specialty text not null,
  bio text not null,
  location text not null,
  price numeric not null check (price >= 0),
  available_days text[] not null default '{}',
  available_times text[] not null default '{}',
  rating numeric not null default 0,
  total_reviews int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.appointments (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references public.users(id) on delete cascade,
  doctor_id uuid not null references public.doctors(id) on delete cascade,
  date date not null,
  time text not null,
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'cancelled')),
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references public.users(id) on delete cascade,
  doctor_id uuid not null references public.doctors(id) on delete cascade,
  appointment_id uuid not null references public.appointments(id) on delete cascade,
  rating int not null check (rating between 1 and 5),
  comment text,
  created_at timestamptz not null default now()
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  message text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create or replace function public.update_doctor_rating()
returns trigger
language plpgsql
security definer
as $$
begin
  update public.doctors
  set
    rating = coalesce((select avg(rating)::numeric(10, 2) from public.reviews where doctor_id = new.doctor_id), 0),
    total_reviews = (select count(*) from public.reviews where doctor_id = new.doctor_id)
  where id = new.doctor_id;
  return new;
end;
$$;

drop trigger if exists reviews_update_doctor_rating on public.reviews;
create trigger reviews_update_doctor_rating
after insert or update on public.reviews
for each row execute function public.update_doctor_rating();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  requested_role text;
  doctor_data jsonb;
begin
  requested_role := coalesce(new.raw_user_meta_data->>'role', 'patient');
  if requested_role not in ('patient', 'doctor', 'admin') then
    requested_role := 'patient';
  end if;

  insert into public.users (id, full_name, email, role, phone, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    new.email,
    requested_role,
    new.raw_user_meta_data->>'phone',
    null
  )
  on conflict (id) do update set
    full_name = excluded.full_name,
    email = excluded.email,
    role = excluded.role,
    phone = excluded.phone;

  doctor_data := new.raw_user_meta_data->'doctor';
  if requested_role = 'doctor' and doctor_data is not null then
    insert into public.doctors (
      user_id,
      specialty,
      bio,
      location,
      price,
      available_days,
      available_times
    )
    values (
      new.id,
      coalesce(doctor_data->>'specialty', 'General Practice'),
      coalesce(doctor_data->>'bio', 'Doctor profile pending update.'),
      coalesce(doctor_data->>'location', 'Clinic location pending'),
      coalesce(nullif(doctor_data->>'price', '')::numeric, 0),
      coalesce(array(select jsonb_array_elements_text(doctor_data->'available_days')), array[]::text[]),
      coalesce(array(select jsonb_array_elements_text(doctor_data->'available_times')), array[]::text[])
    )
    on conflict do nothing;
  end if;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

alter table public.users enable row level security;
alter table public.doctors enable row level security;
alter table public.appointments enable row level security;
alter table public.reviews enable row level security;
alter table public.notifications enable row level security;

drop policy if exists "Users can read profiles" on public.users;
drop policy if exists "Users can insert their own profile" on public.users;
drop policy if exists "Users can update their own profile" on public.users;
create policy "Users can read profiles" on public.users for select using (true);
create policy "Users can insert their own profile" on public.users for insert with check (auth.uid() = id);
create policy "Users can update their own profile" on public.users for update using (auth.uid() = id);

drop policy if exists "Doctors are public" on public.doctors;
drop policy if exists "Doctors can create own profile" on public.doctors;
drop policy if exists "Doctors can update own profile" on public.doctors;
create policy "Doctors are public" on public.doctors for select using (true);
create policy "Doctors can create own profile" on public.doctors for insert with check (auth.uid() = user_id);
create policy "Doctors can update own profile" on public.doctors for update using (auth.uid() = user_id);

drop policy if exists "Appointment participants can read" on public.appointments;
create policy "Appointment participants can read" on public.appointments
for select using (
  auth.uid() = patient_id
  or exists (select 1 from public.doctors where doctors.id = appointments.doctor_id and doctors.user_id = auth.uid())
  or exists (select 1 from public.users where users.id = auth.uid() and users.role = 'admin')
);

drop policy if exists "Patients can create appointments" on public.appointments;
drop policy if exists "Participants can update appointments" on public.appointments;
create policy "Patients can create appointments" on public.appointments for insert with check (auth.uid() = patient_id);
create policy "Participants can update appointments" on public.appointments
for update using (
  auth.uid() = patient_id
  or exists (select 1 from public.doctors where doctors.id = appointments.doctor_id and doctors.user_id = auth.uid())
  or exists (select 1 from public.users where users.id = auth.uid() and users.role = 'admin')
);

drop policy if exists "Reviews are public" on public.reviews;
drop policy if exists "Patients can review own appointments" on public.reviews;
create policy "Reviews are public" on public.reviews for select using (true);
create policy "Patients can review own appointments" on public.reviews
for insert with check (
  auth.uid() = patient_id
  and exists (
    select 1 from public.appointments
    where appointments.id = appointment_id
      and appointments.patient_id = auth.uid()
      and appointments.doctor_id = reviews.doctor_id
      and appointments.status = 'confirmed'
  )
);

drop policy if exists "Users can read own notifications" on public.notifications;
drop policy if exists "Users can update own notifications" on public.notifications;
drop policy if exists "Authenticated users can create notifications" on public.notifications;
create policy "Users can read own notifications" on public.notifications for select using (auth.uid() = user_id);
create policy "Users can update own notifications" on public.notifications for update using (auth.uid() = user_id);
create policy "Authenticated users can create notifications" on public.notifications for insert with check (auth.role() = 'authenticated');

insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true)
on conflict (id) do nothing;

drop policy if exists "Avatar images are public" on storage.objects;
drop policy if exists "Users can upload avatars" on storage.objects;
create policy "Avatar images are public" on storage.objects for select using (bucket_id = 'avatars');
create policy "Users can upload avatars" on storage.objects for insert with check (bucket_id = 'avatars' and auth.role() = 'authenticated');
