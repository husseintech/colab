import EmptyState from "@/components/EmptyState";
import { formatDate } from "@/lib/utils";

type Row = {
  id: number;
  weekLabel: string;
  weekStart: string | null;
  kind: string;
  name: string;
  grade: string;
  reason: string;
};

export default function HonorBoard({ rows }: { rows: Row[] }) {
  if (!rows.length) return <EmptyState icon="🏆" title="لوحة الشرف بانتظار فرسانها" hint="تُضاف أسماء المتميزين أسبوعياً من لوحة الإدارة." />;

  const weeks: { label: string; start: string | null; items: Row[] }[] = [];
  for (const r of rows) {
    const w = weeks.find((x) => x.label === r.weekLabel);
    if (w) w.items.push(r);
    else weeks.push({ label: r.weekLabel, start: r.weekStart, items: [r] });
  }
  const [current, ...past] = weeks;

  return (
    <div className="space-y-10">
      <div className="bg-pattern overflow-hidden rounded-3xl bg-gradient-to-br from-gold-500 via-gold-600 to-gold-800 p-8 text-white shadow-xl">
        <div className="text-center">
          <div className="text-6xl">🏆</div>
          <h3 className="mt-2 font-ruqaa text-4xl">فرسان التعاون</h3>
          <p className="mt-1 text-gold-100">{current.label}{current.start ? ` • ${formatDate(current.start)}` : ""}</p>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {current.items.map((r, i) => (
            <div key={r.id} className="animate-pop rounded-2xl bg-white/95 p-5 text-center text-ink shadow-lg" style={{ animationDelay: `${i * 80}ms` }}>
              <div className="text-4xl">{r.kind === "class" ? "🏫" : i === 0 ? "🥇" : "🎖️"}</div>
              <div className="mt-2 font-display text-xl font-extrabold text-royal-900">{r.name}</div>
              <div className="text-sm text-gold-700">{r.kind === "class" ? "الصف المتميز" : `الصف ${r.grade}`}</div>
              {r.reason && <p className="mt-2 text-sm leading-6 text-slate-600">{r.reason}</p>}
            </div>
          ))}
        </div>
      </div>

      {past.length > 0 && (
        <div>
          <h3 className="mb-4 font-display text-xl font-extrabold text-royal-900">📜 أرشيف لوحة الشرف</h3>
          <div className="grid gap-4 md:grid-cols-2">
            {past.map((w) => (
              <div key={w.label} className="card p-5">
                <div className="mb-3 font-bold text-gold-800">{w.label}</div>
                <ul className="space-y-1.5 text-sm">
                  {w.items.map((r) => (
                    <li key={r.id} className="flex items-center gap-2">
                      <span>{r.kind === "class" ? "🏫" : "🎖️"}</span>
                      <span className="font-semibold">{r.name}</span>
                      {r.grade && <span className="text-slate-500">— {r.grade}</span>}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
