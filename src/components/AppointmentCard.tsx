import { Calendar, Clock, MapPin, XCircle } from 'lucide-react';
import { Appointment } from '../lib/supabase';

const statusStyles = {
  pending: 'bg-amber-50 text-amber-700',
  confirmed: 'bg-primary-100 text-primary-800',
  cancelled: 'bg-rose-50 text-rose-700'
};

export function AppointmentCard({
  appointment,
  onCancel,
  onReview,
  showCountdown = false
}: {
  appointment: Appointment;
  onCancel?: (appointment: Appointment) => void;
  onReview?: (appointment: Appointment) => void;
  showCountdown?: boolean;
}) {
  const doctorName = appointment.doctors?.users?.full_name ?? 'Doctor';
  const countdown = getCountdown(appointment.date, appointment.time);

  return (
    <article className="bento-card">
      <div className="flex flex-col justify-between gap-4 sm:flex-row">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h3 className="text-lg font-bold text-slate-950">Dr. {doctorName}</h3>
            <span className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${statusStyles[appointment.status]}`}>
              {appointment.status}
            </span>
          </div>
          <p className="mt-1 font-medium text-primary-700">{appointment.doctors?.specialty}</p>
          <div className="mt-4 grid gap-2 text-sm text-slate-600 sm:grid-cols-3">
            <span className="flex items-center gap-2"><Calendar className="h-4 w-4" />{appointment.date}</span>
            <span className="flex items-center gap-2"><Clock className="h-4 w-4" />{appointment.time}</span>
            <span className="flex items-center gap-2"><MapPin className="h-4 w-4" />{appointment.doctors?.location}</span>
          </div>
          {appointment.notes ? <p className="mt-4 text-sm text-slate-500">{appointment.notes}</p> : null}
          {showCountdown && appointment.status !== 'cancelled' ? (
            <p className="mt-4 rounded-full bg-primary-100 px-4 py-2 text-sm font-bold text-primary-800">
              Appointment in {countdown}
            </p>
          ) : null}
        </div>
        <div className="flex flex-row gap-2 sm:flex-col sm:items-end">
          {appointment.status === 'pending' && onCancel ? (
            <button
              onClick={() => onCancel(appointment)}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-rose-200 px-4 py-2 text-sm font-bold text-rose-700 transition hover:bg-rose-50 focus-ring"
            >
              <XCircle className="h-4 w-4" />
              Cancel
            </button>
          ) : null}
          {appointment.status === 'confirmed' && onReview ? (
            <button
              onClick={() => onReview(appointment)}
              className="rounded-full bg-primary-700 px-4 py-2 text-sm font-bold text-white transition hover:bg-primary-800 focus-ring"
            >
              Leave Review
            </button>
          ) : null}
        </div>
      </div>
    </article>
  );
}

function getCountdown(date: string, time: string) {
  const target = new Date(`${date}T${time || '00:00'}`);
  const diff = target.getTime() - Date.now();
  if (Number.isNaN(target.getTime())) return date;
  if (diff <= 0) return 'now';
  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff % 86400000) / 3600000);
  const minutes = Math.floor((diff % 3600000) / 60000);
  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}m`;
}
