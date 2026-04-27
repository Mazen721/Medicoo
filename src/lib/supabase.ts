import { createClient } from '@supabase/supabase-js';

export type UserRole = 'patient' | 'doctor' | 'admin';
export type AppointmentStatus = 'pending' | 'confirmed' | 'cancelled';

export type Profile = {
  id: string;
  full_name: string;
  email: string;
  role: UserRole;
  phone: string | null;
  avatar_url: string | null;
  created_at: string;
};

export type Doctor = {
  id: string;
  user_id: string;
  specialty: string;
  bio: string;
  location: string;
  price: number;
  available_days: string[];
  available_times: string[];
  rating: number;
  total_reviews: number;
  created_at: string;
  users?: Profile | null;
};

export type Appointment = {
  id: string;
  patient_id: string;
  doctor_id: string;
  date: string;
  time: string;
  status: AppointmentStatus;
  notes: string | null;
  created_at: string;
  doctors?: Doctor | null;
  users?: Profile | null;
  patients?: Profile | null;
};

export type Review = {
  id: string;
  patient_id: string;
  doctor_id: string;
  appointment_id: string;
  rating: number;
  comment: string | null;
  created_at: string;
  users?: Profile | null;
};

export type Notification = {
  id: string;
  user_id: string;
  message: string;
  is_read: boolean;
  created_at: string;
};

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('Missing Supabase environment variables. Copy .env.example to .env and add your project credentials.');
}

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);
export const supabase = createClient(supabaseUrl || 'https://placeholder.supabase.co', supabaseAnonKey || 'placeholder-anon-key');

export const doctorSelect = `
  *,
  users (
    id,
    full_name,
    email,
    role,
    phone,
    avatar_url,
    created_at
  )
`;
