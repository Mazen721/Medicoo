import { CalendarDays, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Doctor } from '../lib/supabase';
import { formatPrice } from '../lib/format';
import { StarRating } from './StarRating';

export function DoctorCard({ doctor }: { doctor: Doctor }) {
  const name = doctor.users?.full_name ?? 'Doctor';
  const avatar = doctor.users?.avatar_url;

  return (
    <article className="bento-card bento-card-hover">
      <div className="flex gap-4">
        <img
          src={avatar || `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(name)}`}
          alt={name}
          className="h-20 w-20 flex-none rounded-2xl object-cover"
        />
        <div className="min-w-0">
          <h3 className="truncate text-lg font-bold text-slate-950">Dr. {name}</h3>
          <p className="font-medium text-primary-700">{doctor.specialty}</p>
          <p className="mt-2 flex items-center gap-1 text-sm text-slate-500">
            <MapPin className="h-4 w-4" />
            {doctor.location}
          </p>
        </div>
      </div>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
        <StarRating value={doctor.rating || 0} count={doctor.total_reviews || 0} />
        <span className="font-bold text-slate-950">{formatPrice(doctor.price)}</span>
      </div>
      <div className="mt-4 flex items-center gap-2 text-sm text-slate-500">
        <CalendarDays className="h-4 w-4 text-primary-700" />
        {doctor.available_days?.slice(0, 3).join(', ') || 'Schedule available'}
      </div>
      <Link
        to={`/doctors/${doctor.id}`}
        className="mt-5 inline-flex w-full items-center justify-center rounded-full bg-primary-700 px-4 py-3 text-sm font-bold text-white shadow-glow transition hover:bg-primary-800 focus-ring"
      >
        Book Now
      </Link>
    </article>
  );
}
