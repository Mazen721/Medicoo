import { LucideIcon } from 'lucide-react';
import { Link } from 'react-router-dom';

export function SpecialtyCard({ name, icon: Icon }: { name: string; icon: LucideIcon }) {
  return (
    <Link
      to={`/doctors?specialty=${encodeURIComponent(name)}`}
      className="group bento-card bento-card-hover"
    >
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-100 text-primary-700 shadow-sm">
        <Icon className="h-6 w-6" />
      </div>
      <h3 className="font-semibold text-slate-950">{name}</h3>
      <p className="mt-2 text-sm text-slate-500">Find trusted specialists near you.</p>
    </Link>
  );
}
