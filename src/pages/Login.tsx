import { FormEvent, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../hooks/useAuth';
import logoUrl from '../assets/medicoo-logo.png';

export function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { signIn, profile } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);
    try {
      await signIn(email, password);
      toast.success('Welcome back');
      const destination = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname;
      navigate(destination || (profile?.role === 'admin' ? '/admin' : '/dashboard'));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="page-shell grid min-h-[calc(100vh-6rem)] gap-10 py-10 lg:grid-cols-[0.9fr_1fr] lg:items-center">
      <section className="hidden rounded-[2rem] bg-primary-700 p-8 text-white shadow-glow lg:block">
        <div className="flex items-center gap-3 text-3xl font-extrabold">
          <img src={logoUrl} alt="" className="h-14 w-14 rounded-2xl object-cover shadow-sm" />
          Medicoo
        </div>
        <img src="https://images.unsplash.com/photo-1582750433449-648ed127bb54?auto=format&fit=crop&w=900&q=80" alt="Clinical care" className="mt-16 aspect-square w-full rounded-2xl object-cover shadow-ambient" />
        <h2 className="mt-10 text-4xl font-extrabold">Clinical excellence, redefined.</h2>
        <p className="mt-4 text-lg leading-8 text-white/75">Manage reservations, live updates, and care workflows from one calm workspace.</p>
      </section>
      <form onSubmit={submit} className="glass-panel mx-auto w-full max-w-xl rounded-[2rem] p-8">
        <h1 className="text-4xl font-extrabold text-slate-950">Welcome back</h1>
        <p className="mt-2 text-slate-600">Please enter your details to access your account.</p>
        <label className="mt-6 block">
          <span className="micro-label">Email address</span>
          <input type="email" required value={email} onChange={(event) => setEmail(event.target.value)} className="mt-2 w-full rounded-2xl border border-primary-100 px-4 py-4 focus-ring" />
        </label>
        <label className="mt-4 block">
          <span className="micro-label">Password</span>
          <input type="password" required value={password} onChange={(event) => setPassword(event.target.value)} className="mt-2 w-full rounded-2xl border border-primary-100 px-4 py-4 focus-ring" />
        </label>
        <button disabled={loading} className="pill-button mt-6 w-full disabled:opacity-60">
          {loading ? 'Logging in...' : 'Log in'}
        </button>
        <p className="mt-5 text-center text-sm text-slate-500">
          New here? <Link to="/register" className="font-bold text-primary-700">Create an account</Link>
        </p>
      </form>
    </main>
  );
}
