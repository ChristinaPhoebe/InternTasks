export const Spinner = ({ label = "Loading..." }: { label?: string }) => (
  <div className="flex items-center justify-center gap-3 py-12 text-slate-500">
    <div className="h-6 w-6 animate-spin rounded-full border-2 border-slate-300 border-t-indigo-600" />
    <span className="text-sm">{label}</span>
  </div>
);

export const EmptyState = ({ message }: { message: string }) => (
  <div className="rounded-lg border border-dashed border-slate-300 bg-white py-12 text-center text-sm text-slate-500">
    {message}
  </div>
);
