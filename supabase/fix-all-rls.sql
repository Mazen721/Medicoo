drop policy if exists "Appointment participants can read" on public.appointments;
drop policy if exists "Patients can create appointments" on public.appointments;
drop policy if exists "Participants can update appointments" on public.appointments;
drop policy if exists "Admins can delete appointments" on public.appointments;

create policy "Appointment participants can read"
on public.appointments
for select
to authenticated
using (
  auth.uid() = patient_id
  or exists (
    select 1 from public.doctors
    where doctors.id = appointments.doctor_id
      and doctors.user_id = auth.uid()
  )
  or exists (
    select 1 from public.users
    where users.id = auth.uid()
      and users.role = 'admin'
  )
);

create policy "Patients can create appointments"
on public.appointments
for insert
to authenticated
with check (
  auth.uid() = patient_id
  and exists (
    select 1 from public.users
    where users.id = auth.uid()
      and users.role in ('patient', 'doctor')
  )
  and exists (
    select 1 from public.doctors
    where doctors.id = doctor_id
  )
);

create policy "Participants can update appointments"
on public.appointments
for update
to authenticated
using (
  auth.uid() = patient_id
  or exists (
    select 1 from public.doctors
    where doctors.id = appointments.doctor_id
      and doctors.user_id = auth.uid()
  )
  or exists (
    select 1 from public.users
    where users.id = auth.uid()
      and users.role = 'admin'
  )
)
with check (
  auth.uid() = patient_id
  or exists (
    select 1 from public.doctors
    where doctors.id = appointments.doctor_id
      and doctors.user_id = auth.uid()
  )
  or exists (
    select 1 from public.users
    where users.id = auth.uid()
      and users.role = 'admin'
  )
);

create policy "Admins can delete appointments"
on public.appointments
for delete
to authenticated
using (
  exists (
    select 1 from public.users
    where users.id = auth.uid()
      and users.role = 'admin'
  )
);

drop policy if exists "Users can read own notifications" on public.notifications;
drop policy if exists "Users can update own notifications" on public.notifications;
drop policy if exists "Authenticated users can create notifications" on public.notifications;

create policy "Users can read own notifications"
on public.notifications
for select
to authenticated
using (auth.uid() = user_id);

create policy "Users can update own notifications"
on public.notifications
for update
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "Authenticated users can create notifications"
on public.notifications
for insert
to authenticated
with check (true);
