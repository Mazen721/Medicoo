import { useCallback, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { useRealtime } from '../hooks/useRealtime';
import { formatPrice } from '../lib/format';
import { Appointment, Doctor, Profile, supabase } from '../lib/supabase';

const appointmentSelect = '*, doctors(*, users(*)), users(*)';

export function AdminDashboard() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [users, setUsers] = useState<Profile[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    const [doctorResult, userResult, appointmentResult] = await Promise.all([
      supabase.from('doctors').select('*, users(*)').order('created_at', { ascending: false }),
      supabase.from('users').select('*').order('created_at', { ascending: false }),
      supabase.from('appointments').select(appointmentSelect).order('created_at', { ascending: false })
    ]);
    setDoctors((doctorResult.data ?? []) as Doctor[]);
    setUsers((userResult.data ?? []) as Profile[]);
    setAppointments((appointmentResult.data ?? []) as Appointment[]);
    setLoading(false);
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  useRealtime<Appointment>({ table: 'appointments', event: '*', onChange: () => void loadData() });

  const filteredAppointments = useMemo(
    () => appointments.filter((appointment) => !status || appointment.status === status),
    [appointments, status],
  );

  const removeDoctor = async (doctor: Doctor) => {
    const { error } = await supabase.from('doctors').delete().eq('id', doctor.id);
    if (error) toast.error(error.message);
    else {
      toast.success('Doctor removed');
      void loadData();
    }
  };

  if (loading) return <LoadingSpinner />;

  const stats = [
    ['Total doctors', doctors.length],
    ['Total patients', users.filter((user) => user.role === 'patient').length],
    ['Total appointments', appointments.length],
    ['Pending appointments', appointments.filter((appointment) => appointment.status === 'pending').length]
  ];

  return (
    <main>
      <section className="page-shell py-10">
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-slate-950">Admin dashboard</h1>
          <p className="mt-2 text-slate-600">Manage doctors, users, and live appointment activity.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map(([label, value]) => (
            <div key={label} className="bento-card">
              <p className="text-sm font-bold text-slate-500">{label}</p>
              <p className="mt-2 text-3xl font-extrabold text-primary-700">{value}</p>
            </div>
          ))}
        </div>

        <section className="glass-panel mt-8 rounded-2xl p-6">
          <h2 className="text-xl font-extrabold text-slate-950">Doctors management</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Specialty</th>
                  <th className="px-4 py-3">Location</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Action</th>
                </tr>
              </thead>
              <tbody>
                {doctors.map((doctor) => (
                  <tr key={doctor.id} className="border-t border-slate-100">
                    <td className="px-4 py-3 font-semibold">Dr. {doctor.users?.full_name}</td>
                    <td className="px-4 py-3">{doctor.specialty}</td>
                    <td className="px-4 py-3">{doctor.location}</td>
                    <td className="px-4 py-3">{formatPrice(doctor.price)}</td>
                    <td className="px-4 py-3"><button onClick={() => void removeDoctor(doctor)} className="rounded-lg border border-rose-200 px-3 py-2 font-bold text-rose-700">Remove</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="glass-panel mt-8 rounded-2xl p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <h2 className="text-xl font-extrabold text-slate-950">Appointments</h2>
            <select value={status} onChange={(event) => setStatus(event.target.value)} className="rounded-2xl border border-primary-100 bg-white px-3 py-3 focus-ring">
              <option value="">All statuses</option>
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[800px] text-left text-sm">
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  <th className="px-4 py-3">Patient</th>
                  <th className="px-4 py-3">Doctor</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Time</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredAppointments.map((appointment) => (
                  <tr key={appointment.id} className="border-t border-slate-100">
                    <td className="px-4 py-3 font-semibold">{appointment.users?.full_name}</td>
                    <td className="px-4 py-3">Dr. {appointment.doctors?.users?.full_name}</td>
                    <td className="px-4 py-3">{appointment.date}</td>
                    <td className="px-4 py-3">{appointment.time}</td>
                    <td className="px-4 py-3 capitalize">{appointment.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="glass-panel mt-8 rounded-2xl p-6">
          <h2 className="text-xl font-extrabold text-slate-950">Users</h2>
          <div className="mt-4 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {users.map((user) => (
              <div key={user.id} className="rounded-lg border border-slate-100 p-4">
                <h3 className="font-bold text-slate-950">{user.full_name}</h3>
                <p className="text-sm text-slate-500">{user.email}</p>
                <span className="mt-3 inline-flex rounded-full bg-primary-100 px-3 py-1 text-xs font-bold capitalize text-primary-800">{user.role}</span>
              </div>
            ))}
          </div>
        </section>
      </section>
    </main>
  );
}
