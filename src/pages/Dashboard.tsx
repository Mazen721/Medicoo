import { useCallback, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { AppointmentCard } from '../components/AppointmentCard';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { useAuth } from '../hooks/useAuth';
import { useRealtime } from '../hooks/useRealtime';
import { Appointment, supabase } from '../lib/supabase';

const appointmentSelect = '*, doctors(*, users(*)), patients:users!appointments_patient_id_fkey(*)';

export function Dashboard() {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);

  const loadAppointments = useCallback(async () => {
    if (!profile) return;
    if (profile.role === 'doctor') {
      const { data: doctorProfile } = await supabase.from('doctors').select('id').eq('user_id', profile.id).maybeSingle();
      if (!doctorProfile) {
        setAppointments([]);
        setLoading(false);
        return;
      }
      const { data } = await supabase.from('appointments').select(appointmentSelect).eq('doctor_id', doctorProfile.id).order('date', { ascending: true });
      setAppointments((data ?? []) as Appointment[]);
      setLoading(false);
      return;
    }
    const { data } = await supabase.from('appointments').select(appointmentSelect).eq('patient_id', profile.id).order('date', { ascending: true });
    setAppointments((data ?? []) as Appointment[]);
    setLoading(false);
  }, [profile]);

  useEffect(() => {
    void loadAppointments();
  }, [loadAppointments]);

  useRealtime<Appointment>({
    table: 'appointments',
    event: '*',
    enabled: Boolean(profile),
    onChange: () => void loadAppointments()
  });

  const updateStatus = async (appointment: Appointment, status: Appointment['status']) => {
    const { error } = await supabase.from('appointments').update({ status }).eq('id', appointment.id);
    if (error) {
      toast.error(error.message);
      return;
    }
    const doctorName = appointment.doctors?.users?.full_name ?? 'your doctor';
    await supabase.from('notifications').insert({
      user_id: appointment.patient_id,
      message: `Appointment with Dr. ${doctorName} was ${status}.`
    });
    toast.success(`Appointment ${status}`);
    void loadAppointments();
  };

  const upcoming = useMemo(() => appointments.filter((item) => item.status !== 'cancelled' && item.date >= new Date().toISOString().split('T')[0]), [appointments]);
  const past = useMemo(() => appointments.filter((item) => item.status === 'cancelled' || item.date < new Date().toISOString().split('T')[0]), [appointments]);

  if (loading) return <LoadingSpinner />;

  return (
    <main>
      <section className="page-shell py-10">
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-slate-950">{profile?.role === 'doctor' ? 'Doctor dashboard' : 'Patient dashboard'}</h1>
          <p className="mt-2 text-slate-600">Track appointments, status updates, and patient notifications in real time.</p>
        </div>
        <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
          <section>
            <h2 className="mb-4 text-xl font-extrabold text-slate-950">Upcoming appointments</h2>
            <div className="space-y-4">
              {upcoming.map((appointment) => (
                <AppointmentCard
                  key={appointment.id}
                  appointment={appointment}
                  onCancel={(item) => void updateStatus(item, 'cancelled')}
                  onReview={profile?.role === 'patient' ? (item) => navigate(`/doctors/${item.doctor_id}`) : undefined}
                  showCountdown={profile?.role === 'patient'}
                />
              ))}
              {!upcoming.length ? <div className="bento-card text-center text-slate-500">No upcoming appointments.</div> : null}
            </div>
          </section>
          <section>
            <h2 className="mb-4 text-xl font-extrabold text-slate-950">Past appointments</h2>
            <div className="space-y-4">
              {past.map((appointment) => <AppointmentCard key={appointment.id} appointment={appointment} />)}
              {!past.length ? <div className="bento-card text-center text-slate-500">No past appointments.</div> : null}
            </div>
          </section>
        </div>
        {profile?.role === 'doctor' ? (
          <section className="glass-panel mt-8 rounded-2xl p-6">
            <h2 className="text-xl font-extrabold text-slate-950">Doctor actions</h2>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead className="bg-slate-50 text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Patient</th>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Time</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {appointments.map((appointment) => (
                    <tr key={appointment.id} className="border-t border-slate-100">
                    <td className="px-4 py-3 font-semibold">{appointment.patients?.full_name ?? 'Patient'}</td>
                      <td className="px-4 py-3">{appointment.date}</td>
                      <td className="px-4 py-3">{appointment.time}</td>
                      <td className="px-4 py-3 capitalize">{appointment.status}</td>
                      <td className="space-x-2 px-4 py-3">
                        {appointment.status === 'pending' ? (
                          <>
                            <button onClick={() => void updateStatus(appointment, 'confirmed')} className="rounded-lg bg-primary-700 px-3 py-2 font-bold text-white">Confirm</button>
                            <button onClick={() => void updateStatus(appointment, 'cancelled')} className="rounded-lg border border-rose-200 px-3 py-2 font-bold text-rose-700">Cancel</button>
                          </>
                        ) : (
                          <span className="font-bold capitalize text-slate-500">{appointment.status}</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ) : null}
      </section>
    </main>
  );
}
