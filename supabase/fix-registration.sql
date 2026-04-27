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
