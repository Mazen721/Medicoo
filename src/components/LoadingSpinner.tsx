export function LoadingSpinner({ label = 'Loading' }: { label?: string }) {
  return (
    <div className="flex min-h-[220px] items-center justify-center">
      <div className="flex items-center gap-3 text-primary-700">
        <span className="h-5 w-5 animate-spin rounded-full border-2 border-primary-100 border-t-primary-700" />
        <span className="text-sm font-semibold">{label}</span>
      </div>
    </div>
  );
}
