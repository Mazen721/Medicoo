import { Search } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { DoctorCard } from '../components/DoctorCard';
import { DoctorFilters, FilterSidebar } from '../components/FilterSidebar';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { Doctor, doctorSelect, supabase } from '../lib/supabase';

const pageSize = 6;

export function DoctorsList() {
  const [searchParams] = useSearchParams();
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(searchParams.get('q') ?? '');
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState<DoctorFilters>({
    specialty: searchParams.get('specialty') ?? '',
    location: '',
    maxPrice: '',
    minRating: '',
    availableDay: ''
  });

  useEffect(() => {
    setLoading(true);
    supabase
      .from('doctors')
      .select(doctorSelect)
      .order('rating', { ascending: false })
      .then(({ data }) => {
        setDoctors((data ?? []) as Doctor[]);
        setLoading(false);
      });
  }, []);

  const filtered = useMemo(() => {
    const normalized = search.trim().toLowerCase();
    return doctors.filter((doctor) => {
      const name = doctor.users?.full_name?.toLowerCase() ?? '';
      const specialty = doctor.specialty.toLowerCase();
      if (normalized && !name.includes(normalized) && !specialty.includes(normalized)) return false;
      if (filters.specialty && doctor.specialty !== filters.specialty) return false;
      if (filters.location && !doctor.location.toLowerCase().includes(filters.location.toLowerCase())) return false;
      if (filters.maxPrice && Number(doctor.price) > Number(filters.maxPrice)) return false;
      if (filters.minRating && Number(doctor.rating) < Number(filters.minRating)) return false;
      if (filters.availableDay && !doctor.available_days?.includes(filters.availableDay)) return false;
      return true;
    });
  }, [doctors, filters, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  useEffect(() => {
    setPage(1);
  }, [filters, search]);

  return (
    <main>
      <section className="page-shell py-10">
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-slate-950">Find doctors</h1>
          <p className="mt-2 text-slate-600">Filter verified doctors by specialty, location, price, and availability.</p>
        </div>
        <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
          <FilterSidebar filters={filters} onChange={setFilters} />
          <div>
            <div className="glass-panel mb-5 flex items-center gap-3 rounded-2xl px-4 py-3">
              <Search className="h-5 w-5 text-primary-700" />
              <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search by doctor name or specialty" className="w-full outline-none" />
            </div>
            {loading ? <LoadingSpinner /> : (
              <>
                <div className="mb-4 text-sm font-semibold text-slate-500">{filtered.length} doctors found</div>
                <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                  {paginated.map((doctor) => <DoctorCard key={doctor.id} doctor={doctor} />)}
                </div>
                {!paginated.length ? (
                  <div className="bento-card text-center text-slate-500">No doctors match these filters.</div>
                ) : null}
                <div className="mt-8 flex items-center justify-center gap-3">
                  <button disabled={page === 1} onClick={() => setPage((value) => value - 1)} className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-40 focus-ring">Previous</button>
                  <span className="text-sm font-semibold text-slate-600">Page {page} of {totalPages}</span>
                  <button disabled={page === totalPages} onClick={() => setPage((value) => value + 1)} className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-40 focus-ring">Next</button>
                </div>
              </>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
