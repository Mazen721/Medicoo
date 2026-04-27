drop policy if exists "Participants can update appointments" on public.appointments;

create policy "Participants can update appointments" on public.appointments
for update
to authenticated
using (
  auth.uid() = patient_id
  or exists (
    select 1
    from public.doctors
    where doctors.id = appointments.doctor_id
      and doctors.user_id = auth.uid()
  )
  or exists (
    select 1
    from public.users
    where users.id = auth.uid()
      and users.role = 'admin'
  )
)
with check (
  auth.uid() = patient_id
  or exists (
    select 1
    from public.doctors
    where doctors.id = appointments.doctor_id
      and doctors.user_id = auth.uid()
  )
  or exists (
    select 1
    from public.users
    where users.id = auth.uid()
      and users.role = 'admin'
  )
);
