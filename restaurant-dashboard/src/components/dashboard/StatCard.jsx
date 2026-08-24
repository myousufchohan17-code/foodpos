export default function StatCard({ title, value, icon, color, hint }) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-3.5 shadow-sm transition hover:shadow-md sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs text-gray-500 sm:text-sm">{title}</p>
          <h2 className="mt-1 truncate text-lg font-bold sm:mt-2 sm:text-3xl">
            {value}
          </h2>
          {hint ? (
            <p className="mt-1 text-xs text-gray-500 sm:mt-2 sm:text-sm">
              {hint}
            </p>
          ) : null}
        </div>
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl sm:h-12 sm:w-12 ${color}`}
        >
          {icon}
        </div>
      </div>
    </div>
  );
}
