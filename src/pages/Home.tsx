import { motion } from 'framer-motion';
import { Baby, Brain, CalendarCheck, HeartPulse, Search, ShieldCheck, Sparkles, Stethoscope, Syringe, UserRoundCheck } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { DoctorCard } from '../components/DoctorCard';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { SpecialtyCard } from '../components/SpecialtyCard';
import { Doctor, doctorSelect, supabase } from '../lib/supabase';

const specialties = [
  { name: 'Cardiology', icon: HeartPulse },
  { name: 'Dermatology', icon: Sparkles },
  { name: 'Pediatrics', icon: Baby },
  { name: 'Dentistry', icon: ShieldCheck },
  { name: 'Neurology', icon: Brain },
  { name: 'Orthopedics', icon: Syringe }
];

export function Home() {
  const [query, setQuery] = useState('');
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    supabase
      .from('doctors')
      .select(doctorSelect)
      .order('rating', { ascending: false })
      .limit(3)
      .then(({ data }) => {
        setDoctors((data ?? []) as Doctor[]);
        setLoading(false);
      });
  }, []);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    navigate(`/doctors?q=${encodeURIComponent(query)}`);
  };

  return (
    <main className="overflow-hidden">
      <section className="relative">
        <div className="absolute right-0 top-0 h-80 w-80 rounded-full bg-primary-100/70 blur-3xl" />
        <div className="page-shell grid gap-10 py-16 lg:grid-cols-[1.02fr_0.98fr] lg:items-center lg:py-24">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}>
            <span className="inline-flex items-center gap-2 rounded-full bg-white/80 px-4 py-2 text-sm font-bold text-primary-800 shadow-sm backdrop-blur">
              <Stethoscope className="h-4 w-4" />
              Premium clinical reservations
            </span>
            <h1 className="mt-6 max-w-3xl text-5xl font-extrabold leading-[1.05] text-slate-950 sm:text-6xl lg:text-7xl">
              Find & book your doctor instantly.
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-600">
              Connect with top-rated medical professionals, schedule appointments, and manage your health journey in one refined workspace.
            </p>
            <form onSubmit={submit} className="glass-panel mt-8 flex max-w-2xl flex-col gap-3 rounded-2xl p-3 sm:flex-row">
              <div className="field-shell flex flex-1 items-center gap-3">
                <Search className="h-5 w-5 text-primary-700" />
                <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search doctors or specialties" className="w-full bg-transparent py-3 outline-none" />
              </div>
              <button className="pill-button">Get Started</button>
            </form>
          </motion.div>
          <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.45, delay: 0.1 }} className="glass-panel rounded-[2rem] p-3">
            <img
              src="https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=1100&q=80"
              alt="Doctor consultation"
              className="aspect-[4/3] w-full rounded-[1.5rem] object-cover"
            />
          </motion.div>
        </div>
      </section>

      <section className="page-shell py-16">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl font-extrabold text-slate-950">Featured specialties</h2>
            <p className="mt-2 text-slate-600">Browse common medical categories.</p>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {specialties.map((specialty) => <SpecialtyCard key={specialty.name} {...specialty} />)}
        </div>
      </section>

      <section className="bg-primary-100/45 py-16">
        <div className="page-shell">
          <h2 className="text-center text-3xl font-extrabold text-slate-950">How it works</h2>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {[
              ['Search', 'Search by specialty and area'],
              ['Book', 'Choose a slot that fits'],
              ['Visit', 'Visit with confidence']
            ].map(([label, step], index) => (
              <div key={step} className="bento-card text-center">
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary-700 text-white shadow-glow">
                  {index === 1 ? <CalendarCheck className="h-6 w-6" /> : index + 1}
                </div>
                <p className="micro-label text-primary-700">{label}</p>
                <h3 className="font-bold text-slate-950">{step}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">Clear doctor profiles, appointment status tracking, and instant notifications keep the process simple.</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="page-shell py-16">
        <h2 className="text-3xl font-extrabold text-slate-950">Top rated doctors</h2>
        {loading ? <LoadingSpinner /> : (
          <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {doctors.map((doctor) => <DoctorCard key={doctor.id} doctor={doctor} />)}
            {!doctors.length ? <p className="text-slate-500">Connect Supabase and add doctors to populate this section.</p> : null}
          </div>
        )}
      </section>

      <footer className="border-t border-slate-100 bg-white/60 py-8 backdrop-blur">
        <div className="page-shell flex flex-col justify-between gap-3 text-sm text-slate-500 sm:flex-row">
          <span>Medicoo</span>
          <span>Professional doctor reservations powered by Supabase.</span>
        </div>
      </footer>
    </main>
  );
}
