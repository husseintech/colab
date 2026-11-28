export default function EmptyState({ icon = "📭", title, hint }: { icon?: string; title: string; hint?: string }) {
  return (
    <div className="card flex flex-col items-center justify-center px-6 py-14 text-center">
      <div className="text-5xl">{icon}</div>
      <div className="mt-3 font-display text-lg font-bold text-royal-900">{title}</div>
      {hint && <p className="mt-1 max-w-md text-sm text-slate-500">{hint}</p>}
    </div>
  );
}
