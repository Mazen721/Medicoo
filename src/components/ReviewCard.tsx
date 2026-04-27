import { Review } from '../lib/supabase';
import { StarRating } from './StarRating';

export function ReviewCard({ review }: { review: Review }) {
  return (
    <article className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h4 className="font-bold text-slate-950">{review.users?.full_name ?? 'Patient'}</h4>
          <p className="text-sm text-slate-500">{new Date(review.created_at).toLocaleDateString()}</p>
        </div>
        <StarRating value={review.rating} />
      </div>
      <p className="mt-4 text-slate-600">{review.comment || 'No comment provided.'}</p>
    </article>
  );
}
