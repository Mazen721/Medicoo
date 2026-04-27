import { CalendarCheck, Clock, MapPin } from 'lucide-react';
import { FormEvent, useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { ReviewCard } from '../components/ReviewCard';
import { StarRating } from '../components/StarRating';
import { useAuth } from '../hooks/useAuth';
import { formatPrice } from '../lib/format';
import { Appointment, Doctor, doctorSelect, Review, supabase } from '../lib/supabase';

export function DoctorProfile() {
  const { id } = useParams();
  const { profile } = useAuth();
  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [notes, setNotes] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');

  useEffect(() => {
    if (!id) return;
    Promise.all([
      supabase.from('doctors').select(doctorSelect).eq('id', id).single(),
      supabase.from('reviews').select('*, users(*)').eq('doctor_id', id).order('created_at', { ascending: false })
    ]).then(([doctorResult, reviewResult]) => {
      setDoctor(doctorResult.data as Doctor | null);
      setReviews((reviewResult.data ?? []) as Review[]);
      setLoading(false);
    });
  }, [id]);

  useEffect(() => {
    if (!profile || !id) return;
    supabase
      .from('appointments')
      .select('*')
      .eq('patient_id', profile.id)
      .eq('doctor_id', id)
      .then(({ data }) => setAppointments((data ?? []) as Appointment[]));
  }, [id, profile]);

  const canReview = useMemo(
    () => Boolean(profile && appointments.some((appointment) => appointment.status === 'confirmed')),
    [appointments, profile],
  );

  const book = async (event: FormEvent) => {
    event.preventDefault();
    if (!profile) {
      toast.error('Please log in as a patient to book.');
      return;
    }
    if (!doctor || !date || !time) {
      toast.error('Choose a date and time.');
      return;
    }

    const { error } = await supabase.from('appointments').insert({
      patient_id: profile.id,
      doctor_id: doctor.id,
      date,
      time,
      notes,
      status: 'pending'
    });

    if (error) {
      toast.error(error.message);
      return;
    }

    toast.success('Appointment requested');
    setNotes('');
  };

  const submitReview = async (event: FormEvent) => {
    event.preventDefault();
    if (!profile || !doctor) return;
    const appointment = appointments.find((item) => item.status === 'confirmed');
    if (!appointment) {
      toast.error('You need a confirmed appointment first.');
      return;
    }

    const { error } = await supabase.from('reviews').insert({
      patient_id: profile.id,
      doctor_id: doctor.id,
      appointment_id: appointment.id,
      rating: reviewRating,
      comment: reviewComment
    });

    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success('Review submitted');
    setReviewComment('');
  };

  if (loading) return <LoadingSpinner />;
  if (!doctor) return <main className="page-shell py-16 text-slate-600">Doctor not found.</main>;

  return (
    <main>
      <section className="page-shell grid gap-6 py-10 lg:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          <article className="bento-card">
            <div className="flex flex-col gap-5 sm:flex-row">
              <img src={doctor.users?.avatar_url || `https://api.dicebear.com/9.x/initials/svg?seed=${doctor.users?.full_name ?? 'Doctor'}`} alt={doctor.users?.full_name ?? 'Doctor'} className="h-28 w-28 rounded-2xl object-cover" />
              <div>
                <h1 className="text-3xl font-extrabold text-slate-950">Dr. {doctor.users?.full_name}</h1>
                <p className="mt-1 text-lg font-semibold text-primary-700">{doctor.specialty}</p>
                <p className="mt-3 flex items-center gap-2 text-slate-600"><MapPin className="h-5 w-5" />{doctor.location}</p>
                <div className="mt-3"><StarRating value={doctor.rating || 0} count={doctor.total_reviews || reviews.length} /></div>
              </div>
            </div>
            <div className="mt-6 border-t border-slate-100 pt-6">
              <h2 className="font-bold text-slate-950">About</h2>
              <p className="mt-2 leading-7 text-slate-600">{doctor.bio}</p>
            </div>
          </article>

          <article className="bento-card">
            <h2 className="text-xl font-extrabold text-slate-950">Reviews</h2>
            <div className="mt-5 space-y-4">
              {reviews.map((review) => <ReviewCard key={review.id} review={review} />)}
              {!reviews.length ? <p className="text-slate-500">No reviews yet.</p> : null}
            </div>
            {canReview ? (
              <form onSubmit={submitReview} className="mt-6 rounded-2xl bg-primary-50 p-5">
                <h3 className="font-bold text-slate-950">Leave a review</h3>
                <div className="mt-4 grid gap-3 sm:grid-cols-[140px_1fr]">
                  <select value={reviewRating} onChange={(event) => setReviewRating(Number(event.target.value))} className="rounded-2xl border border-primary-100 px-3 py-3 focus-ring">
                    {[5, 4, 3, 2, 1].map((rating) => <option key={rating} value={rating}>{rating} stars</option>)}
                  </select>
                  <input value={reviewComment} onChange={(event) => setReviewComment(event.target.value)} placeholder="Share your experience" className="rounded-2xl border border-primary-100 px-3 py-3 focus-ring" />
                </div>
                <button className="pill-button mt-4 px-5 py-2">Submit review</button>
              </form>
            ) : null}
          </article>
        </div>

        <aside className="glass-panel h-fit rounded-2xl p-6 lg:sticky lg:top-24">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-xl font-extrabold text-slate-950">Book appointment</h2>
            <span className="text-xl font-extrabold text-primary-700">{formatPrice(doctor.price)}</span>
          </div>
          <form onSubmit={book} className="space-y-5">
            <label className="block">
              <span className="text-sm font-bold text-slate-700">Date</span>
              <input type="date" value={date} min={new Date().toISOString().split('T')[0]} onChange={(event) => setDate(event.target.value)} className="mt-2 w-full rounded-2xl border border-primary-100 px-3 py-3 focus-ring" />
            </label>
            <div>
              <span className="text-sm font-bold text-slate-700">Available days</span>
              <div className="mt-2 flex flex-wrap gap-2">
                {doctor.available_days?.map((day) => <span key={day} className="rounded-full bg-primary-100 px-3 py-1 text-sm font-semibold text-primary-800">{day}</span>)}
              </div>
            </div>
            <div>
              <span className="text-sm font-bold text-slate-700">Time slots</span>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {doctor.available_times?.map((slot) => (
                  <button type="button" key={slot} onClick={() => setTime(slot)} className={`rounded-full border px-3 py-2 text-sm font-bold transition focus-ring ${time === slot ? 'border-primary-700 bg-primary-700 text-white' : 'border-slate-200 bg-white/80 text-slate-700 hover:border-primary-700'}`}>
                    {slot}
                  </button>
                ))}
              </div>
            </div>
            <label className="block">
              <span className="text-sm font-bold text-slate-700">Notes</span>
              <textarea value={notes} onChange={(event) => setNotes(event.target.value)} rows={4} className="mt-2 w-full rounded-2xl border border-primary-100 px-3 py-3 focus-ring" placeholder="Optional notes for the clinic" />
            </label>
            <button className="pill-button inline-flex w-full items-center justify-center gap-2">
              <CalendarCheck className="h-5 w-5" />
              Confirm Booking
            </button>
          </form>
          <p className="mt-4 flex items-center gap-2 text-sm text-slate-500"><Clock className="h-4 w-4" />Pending bookings can be managed from the dashboard.</p>
        </aside>
      </section>
    </main>
  );
}
