export const Pagination = ({
  page,
  pages,
  onChange,
}: {
  page: number;
  pages: number;
  onChange: (page: number) => void;
}) => {
  if (pages <= 1) return null;

  const pagesList: number[] = [];
  for (let p = 1; p <= pages; p++) {
    if (p === 1 || p === pages || Math.abs(p - page) <= 1) {
      pagesList.push(p);
    }
  }

  return (
    <nav className="mt-8 flex items-center justify-center gap-1">
      <button
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
        className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-100 disabled:opacity-40 transition"
      >
        Prev
      </button>

      {pagesList.map((p, i) => {
        const prev = pagesList[i - 1];
        const showEllipsis = prev !== undefined && p - prev > 1;
        return (
          <span key={p} className="flex items-center">
            {showEllipsis && <span className="px-1 text-slate-400">…</span>}
            <button
              onClick={() => onChange(p)}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                p === page
                  ? "bg-indigo-600 text-white"
                  : "border border-slate-300 text-slate-600 hover:bg-slate-100"
              }`}
            >
              {p}
            </button>
          </span>
        );
      })}

      <button
        disabled={page >= pages}
        onClick={() => onChange(page + 1)}
        className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-100 disabled:opacity-40 transition"
      >
        Next
      </button>
    </nav>
  );
};
