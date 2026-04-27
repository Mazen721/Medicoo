drop policy if exists "Reviews are public" on public.reviews;
drop policy if exists "Patients can review own appointments" on public.reviews;

create policy "Reviews are public"
on public.reviews
for select
to anon, authenticated
using (true);

create policy "Patients can review own confirmed appointments"
on public.reviews
for insert
to authenticated
with check (
  auth.uid() = patient_id
  and exists (
    select 1
    from public.appointments
    where appointments.id = reviews.appointment_id
      and appointments.patient_id = auth.uid()
      and appointments.doctor_id = reviews.doctor_id
      and appointments.status = 'confirmed'
  )
);
