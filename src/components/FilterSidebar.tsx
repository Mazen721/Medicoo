import { SlidersHorizontal } from 'lucide-react';

export type DoctorFilters = {
  specialty: string;
  location: string;
  maxPrice: string;
  minRating: string;
  availableDay: string;
};

const specialties = ['', 'Cardiology', 'Dermatology', 'Pediatrics', 'Dentistry', 'Neurology', 'Orthopedics'];
const days = ['', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export function FilterSidebar({
  filters,
  onChange
}: {
  filters: DoctorFilters;
  onChange: (filters: DoctorFilters) => void;
}) {
  const update = (key: keyof DoctorFilters, value: string) => onChange({ ...filters, [key]: value });

  return (
    <aside className="glass-panel rounded-2xl p-5 lg:sticky lg:top-24">
      <div className="mb-5 flex items-center gap-2">
        <SlidersHorizontal className="h-5 w-5 text-primary-700" />
        <h2 className="font-bold text-slate-950">Filters</h2>
      </div>
      <div className="space-y-4">
        <label className="block">
          <span className="micro-label">Specialty</span>
          <select value={filters.specialty} onChange={(event) => update('specialty', event.target.value)} className="mt-2 w-full rounded-2xl border border-primary-100 px-3 py-3 focus-ring">
            {specialties.map((item) => <option key={item} value={item}>{item || 'Any specialty'}</option>)}
          </select>
        </label>
        <label className="block">
          <span className="micro-label">Location</span>
          <input value={filters.location} onChange={(event) => update('location', event.target.value)} placeholder="City or area" className="mt-2 w-full rounded-2xl border border-primary-100 px-3 py-3 focus-ring" />
        </label>
        <label className="block">
          <span className="micro-label">Max price</span>
          <input type="number" min="0" value={filters.maxPrice} onChange={(event) => update('maxPrice', event.target.value)} placeholder="Any price" className="mt-2 w-full rounded-2xl border border-primary-100 px-3 py-3 focus-ring" />
        </label>
        <label className="block">
          <span className="micro-label">Minimum rating</span>
          <select value={filters.minRating} onChange={(event) => update('minRating', event.target.value)} className="mt-2 w-full rounded-2xl border border-primary-100 px-3 py-3 focus-ring">
            <option value="">Any rating</option>
            <option value="4">4+ stars</option>
            <option value="3">3+ stars</option>
          </select>
        </label>
        <label className="block">
          <span className="micro-label">Available day</span>
          <select value={filters.availableDay} onChange={(event) => update('availableDay', event.target.value)} className="mt-2 w-full rounded-2xl border border-primary-100 px-3 py-3 focus-ring">
            {days.map((item) => <option key={item} value={item}>{item || 'Any day'}</option>)}
          </select>
        </label>
      </div>
    </aside>
  );
}
