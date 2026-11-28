/** رسم بياني أفقي بسيط وخفيف (بدون مكتبات) */
export default function BarChart({
  data,
  color = "bg-royal-600",
  unit = "",
}: {
  data: { label: string; value: number; sub?: string }[];
  color?: string;
  unit?: string;
}) {
  const max = Math.max(1, ...data.map((d) => d.value));
  const total = data.reduce((a, d) => a + d.value, 0);
  return (
    <div className="space-y-3">
      {data.map((d, i) => {
        const pct = total ? Math.round((d.value / total) * 100) : 0;
        return (
          <div key={i}>
            <div className="mb-1 flex items-center justify-between gap-3 text-sm">
              <span className="font-semibold text-slate-700">{d.label}</span>
              <span className="shrink-0 font-bold text-royal-800">
                {d.value.toLocaleString("ar-EG")}{unit} <span className="text-xs font-normal text-slate-500">({pct.toLocaleString("ar-EG")}٪)</span>
              </span>
            </div>
            <div className="h-3 overflow-hidden rounded-full bg-slate-100">
              <div className={`h-full rounded-full ${color} transition-all duration-700`} style={{ width: `${(d.value / max) * 100}%` }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}
