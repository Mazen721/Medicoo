import { Session, User } from '@supabase/supabase-js';
import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { Profile, supabase, UserRole } from '../lib/supabase';

type DoctorRegistration = {
  specialty: string;
  bio: string;
  location: string;
  price: number;
  available_days: string[];
  available_times: string[];
};

type RegisterInput = {
  full_name: string;
  email: string;
  password: string;
  phone: string;
  role: Exclude<UserRole, 'admin'>;
  doctor?: DoctorRegistration;
};

type AuthContextValue = {
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (input: RegisterInput) => Promise<void>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
};

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  const ensureProfile = useCallback(async (authUser: User) => {
    const metadata = authUser.user_metadata ?? {};
    const fallbackProfile = {
      id: authUser.id,
      full_name: metadata.full_name ?? authUser.email?.split('@')[0] ?? 'User',
      email: authUser.email ?? '',
      role: (metadata.role === 'doctor' || metadata.role === 'admin' ? metadata.role : 'patient') as UserRole,
      phone: metadata.phone ?? null,
      avatar_url: null
    };

    const { data, error } = await supabase.from('users').select('*').eq('id', authUser.id).maybeSingle();
    if (data && !error) {
      setProfile(data as Profile);
      return;
    }

    const { data: createdProfile, error: createError } = await supabase
      .from('users')
      .upsert(fallbackProfile)
      .select('*')
      .single();

    if (createError) {
      setProfile({ ...fallbackProfile, created_at: new Date().toISOString() });
      return;
    }

    setProfile(createdProfile as Profile);

    if (fallbackProfile.role === 'doctor' && metadata.doctor) {
      const { data: existingDoctor } = await supabase.from('doctors').select('id').eq('user_id', authUser.id).maybeSingle();
      if (!existingDoctor) {
        await supabase.from('doctors').insert({
          user_id: authUser.id,
          specialty: metadata.doctor.specialty,
          bio: metadata.doctor.bio,
          location: metadata.doctor.location,
          price: metadata.doctor.price,
          available_days: metadata.doctor.available_days,
          available_times: metadata.doctor.available_times
        });
      }
    }
  }, []);

  const loadProfile = useCallback(async (authUser: User) => {
    const { data, error } = await supabase.from('users').select('*').eq('id', authUser.id).maybeSingle();
    if (error) {
      await ensureProfile(authUser);
      return;
    }
    if (data) {
      setProfile(data as Profile);
    } else {
      await ensureProfile(authUser);
    }
  }, [ensureProfile]);

  const refreshProfile = useCallback(async () => {
    const { data } = await supabase.auth.getSession();
    if (data.session?.user) {
      await loadProfile(data.session.user);
    }
  }, [loadProfile]);

  useEffect(() => {
    let mounted = true;

    supabase.auth.getSession().then(async ({ data }) => {
      if (!mounted) return;
      setSession(data.session);
      if (data.session?.user) {
        await loadProfile(data.session.user);
      }
      setLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      if (nextSession?.user) {
        setLoading(true);
        void loadProfile(nextSession.user).finally(() => setLoading(false));
      } else {
        setProfile(null);
        setLoading(false);
      }
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, [loadProfile]);

  const signIn = useCallback(async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    if (data.user) await loadProfile(data.user);
  }, [loadProfile]);

  const signUp = useCallback(async (input: RegisterInput) => {
    const { data, error } = await supabase.auth.signUp({
      email: input.email,
      password: input.password,
      options: {
        data: {
          full_name: input.full_name,
          role: input.role,
          phone: input.phone,
          doctor: input.role === 'doctor' ? input.doctor : null
        }
      }
    });
    if (error) throw error;
    if (!data.user) throw new Error('Registration failed. Please try again.');

    if (data.session) {
      await refreshProfile();
    }
  }, [refreshProfile]);

  const signOut = useCallback(async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      user: session?.user ?? null,
      profile,
      loading,
      signIn,
      signUp,
      signOut,
      refreshProfile
    }),
    [session, profile, loading, signIn, signUp, signOut, refreshProfile],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
