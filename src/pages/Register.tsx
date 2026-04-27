import { FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../hooks/useAuth';
import { UserRole } from '../lib/supabase';

const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const defaultTimes = ['09:00', '10:00', '11:00', '13:00', '14:00', '15:00'];

export function Register() {
  const { signUp } = useAuth();
  const navigate = useNavigate();
  const [role, setRole] = useState<Exclude<UserRole, 'admin'>>('patient');
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    full_name: '',
    email: '',
    password: '',
    phone: '',
    specialty: '',
    bio: '',
    location: '',
    price: '',
    available_days: ['Monday', 'Wednesday'],
    available_times: ['09:00', '10:00']
  });

  const update = (key: keyof typeof form, value: string | string[]) => setForm((current) => ({ ...current, [key]: value }));
  const toggleList = (key: 'available_days' | 'available_times', value: string) => {
    const list = form[key];
    update(key, list.includes(value) ? list.filter((item) => item !== value) : [...list, value]);
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);
    try {
      await signUp({
        full_name: form.full_name,
        email: form.email,
        password: form.password,
        phone: form.phone,
        role,
        doctor: role === 'doctor' ? {
          specialty: form.specialty,
          bio: form.bio,
          location: form.location,
          price: Number(form.price),
          available_days: form.available_days,
          available_times: form.available_times
        } : undefined
      });
      toast.success('Account created. If email confirmation is enabled, confirm your email before logging in.');
      navigate('/login');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Registration failed';
      if (message.toLowerCase().includes('rate limit')) {
        toast.error('Supabase email rate limit reached. Wait for it to reset or disable email confirmation while developing.');
      } else {
        toast.error(message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="py-10">
      <form onSubmit={submit} className="page-shell max-w-3xl">
        <div className="glass-panel rounded-[2rem] p-6 sm:p-8">
          <h1 className="text-4xl font-extrabold text-slate-950">Create account</h1>
          <p className="mt-2 text-slate-600">Register as a patient or a doctor.</p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="micro-label">Full name</span>
              <input required value={form.full_name} onChange={(event) => update('full_name', event.target.value)} className="mt-2 w-full rounded-2xl border border-primary-100 px-4 py-4 focus-ring" />
            </label>
            <label className="block">
              <span className="micro-label">Phone</span>
              <input required value={form.phone} onChange={(event) => update('phone', event.target.value)} className="mt-2 w-full rounded-2xl border border-primary-100 px-4 py-4 focus-ring" />
            </label>
            <label className="block">
              <span className="micro-label">Email</span>
              <input type="email" required value={form.email} onChange={(event) => update('email', event.target.value)} className="mt-2 w-full rounded-2xl border border-primary-100 px-4 py-4 focus-ring" />
            </label>
            <label className="block">
              <span className="micro-label">Password</span>
              <input type="password" minLength={6} required value={form.password} onChange={(event) => update('password', event.target.value)} className="mt-2 w-full rounded-2xl border border-primary-100 px-4 py-4 focus-ring" />
            </label>
          </div>

          <div className="mt-5">
            <span className="micro-label">Role</span>
            <div className="mt-2 grid gap-3 sm:grid-cols-2">
              {(['patient', 'doctor'] as const).map((item) => (
                <button type="button" key={item} onClick={() => setRole(item)} className={`rounded-2xl border px-4 py-4 text-left font-bold capitalize transition focus-ring ${role === item ? 'border-primary-700 bg-primary-100 text-primary-800' : 'border-white bg-white/80 text-slate-700'}`}>
                  {item}
                </button>
              ))}
            </div>
          </div>

          {role === 'doctor' ? (
            <div className="mt-6 rounded-2xl bg-primary-50/90 p-5">
              <h2 className="font-extrabold text-slate-950">Doctor details</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <input required placeholder="Specialty" value={form.specialty} onChange={(event) => update('specialty', event.target.value)} className="rounded-2xl border border-primary-100 px-4 py-4 focus-ring" />
                <input required placeholder="Location" value={form.location} onChange={(event) => update('location', event.target.value)} className="rounded-2xl border border-primary-100 px-4 py-4 focus-ring" />
                <input required type="number" min="0" placeholder="Price" value={form.price} onChange={(event) => update('price', event.target.value)} className="rounded-2xl border border-primary-100 px-4 py-4 focus-ring" />
                <textarea required placeholder="Bio" value={form.bio} onChange={(event) => update('bio', event.target.value)} className="rounded-2xl border border-primary-100 px-4 py-4 focus-ring sm:col-span-2" rows={4} />
              </div>
              <div className="mt-4">
                <span className="text-sm font-bold text-slate-700">Available days</span>
                <div className="mt-2 flex flex-wrap gap-2">
                  {days.map((day) => (
                    <button type="button" key={day} onClick={() => toggleList('available_days', day)} className={`rounded-full px-3 py-2 text-sm font-bold ${form.available_days.includes(day) ? 'bg-primary-700 text-white' : 'bg-white text-slate-600'}`}>{day}</button>
                  ))}
                </div>
              </div>
              <div className="mt-4">
                <span className="text-sm font-bold text-slate-700">Available times</span>
                <div className="mt-2 flex flex-wrap gap-2">
                  {defaultTimes.map((slot) => (
                    <button type="button" key={slot} onClick={() => toggleList('available_times', slot)} className={`rounded-full px-3 py-2 text-sm font-bold ${form.available_times.includes(slot) ? 'bg-primary-700 text-white' : 'bg-white text-slate-600'}`}>{slot}</button>
                  ))}
                </div>
              </div>
            </div>
          ) : null}

        <button disabled={loading} className="pill-button mt-6 w-full disabled:opacity-60">
            {loading ? 'Creating account...' : 'Create account'}
          </button>
          <p className="mt-5 text-center text-sm text-slate-500">
            Already have an account? <Link to="/login" className="font-bold text-primary-700">Log in</Link>
          </p>
        </div>
      </form>
    </main>
  );
}
