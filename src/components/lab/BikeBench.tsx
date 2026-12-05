"use client";

import { cn } from "@/lib/utils";

const FRONT = { x: 262, y: 170, r: 34 }; // 40 سناً
const REAR = { x: 105, y: 170, r: 17 }; // 20 سناً
const PARTS = ["رفع العجل الخلفي", "الدواسة", "المسنن الأمامي", "الجنزير", "المسنن الخلفي", "العجل الخلفي"];

const spin = (deg: number, x: number, y: number) => ({ transform: `rotate(${deg}deg)`, transformOrigin: `${x}px ${y}px`, transition: "transform 2s ease-in-out" });

function Gear({ x, y, r, teeth }: { x: number; y: number; r: number; teeth: number }) {
  return (
    <>
      <circle cx={x} cy={y} r={r} fill="#fde68a" stroke="#92400e" strokeWidth="5" strokeDasharray={`${(Math.PI * r) / teeth} ${(Math.PI * r) / teeth}`} />
      <circle cx={x} cy={y} r={r - 5} fill="#fef3c7" stroke="#92400e" strokeWidth="1.5" />
      <path d={`M${x - r + 5} ${y}H${x + r - 5}M${x} ${y - r + 5}V${y + r - 5}`} stroke="#92400e" strokeWidth="2.5" />
    </>
  );
}

/** طاولة تركيب الدراجة: كل خطوة صحيحة تُظهر قطعة، وبعد اكتمالها تعمل الدواسة */
export default function BikeBench({ done, turns, onTurn }: { done: number; turns: number; onTurn: (n: number) => void }) {
  const ready = done >= PARTS.length;
  const n = ready ? turns : 0;
  const part = (i: number) => ({ opacity: done > i ? 1 : 0.12, transition: "opacity .6s" });
  return (
    <div className="space-y-3 text-center">
      <svg viewBox="0 0 400 260" className="mx-auto w-full max-w-lg" role="img" aria-label="رسم الدراجة قيد التركيب">
        {/* الهيكل ثابت */}
        <path d="M105 170 L170 85 L262 170 Z M170 85 L300 85 L262 170 M300 85 L330 170 M170 85 L160 65 H185 M300 85 L292 58 H318" fill="none" stroke="#23369f" strokeWidth="6" strokeLinejoin="round" strokeLinecap="round" />
        <circle cx="330" cy="170" r="55" fill="none" stroke="#334155" strokeWidth="7" />
        <path d="M10 228 H390" stroke="#cbd5e1" strokeWidth="3" />
        {/* العجل الخلفي */}
        <g style={part(5)}>
          <g style={spin(n * 720, REAR.x, REAR.y)}>
            <circle cx={REAR.x} cy={REAR.y} r="55" fill="none" stroke="#334155" strokeWidth="7" />
            <path d="M50 170H160M105 115V225M66 131L144 209M144 131L66 209" stroke="#94a3b8" strokeWidth="2" />
            <circle cx={REAR.x} cy="115" r="6" fill="#e11d48" />
          </g>
        </g>
        {/* حامل الرفع */}
        <g style={part(0)}>
          <path d="M105 170 L80 252 M105 170 L130 252 M70 252 H140" stroke="#047857" strokeWidth="5" fill="none" />
        </g>
        {/* الجنزير */}
        <path
          d={`M${REAR.x} ${REAR.y - REAR.r} L${FRONT.x} ${FRONT.y - FRONT.r} A${FRONT.r} ${FRONT.r} 0 0 1 ${FRONT.x} ${FRONT.y + FRONT.r} L${REAR.x} ${REAR.y + REAR.r} A${REAR.r} ${REAR.r} 0 0 1 ${REAR.x} ${REAR.y - REAR.r}`}
          fill="none" stroke="#0f172a" strokeWidth="5" strokeDasharray="7 4"
          style={{ ...part(3), strokeDashoffset: -n * 220, transition: "stroke-dashoffset 2s ease-in-out, opacity .6s" }}
        />
        <g style={part(4)}><g style={spin(n * 720, REAR.x, REAR.y)}><Gear {...REAR} teeth={10} /></g></g>
        <g style={part(2)}><g style={spin(n * 360, FRONT.x, FRONT.y)}><Gear {...FRONT} teeth={20} /></g></g>
        {/* الدواسة */}
        <g style={part(1)}>
          <g style={spin(n * 360, FRONT.x, FRONT.y)}>
            <path d={`M${FRONT.x} ${FRONT.y} V${FRONT.y + 48}`} stroke="#be123c" strokeWidth="7" strokeLinecap="round" />
            <rect x={FRONT.x - 15} y={FRONT.y + 44} width="30" height="10" rx="3" fill="#be123c" />
          </g>
        </g>
      </svg>

      <div className="flex flex-wrap justify-center gap-1.5">
        {PARTS.map((p, i) => <span key={p} className={cn("chip", done > i ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-500")}>{done > i ? "✓" : i + 1} {done > i ? p : "؟"}</span>)}
      </div>

      {ready ? (
        <>
          <p className="font-bold text-royal-800">👇 اضغطوا الزر، وراقبوا النقطة الحمراء على العجل الخلفي</p>
          <div className="flex justify-center gap-2">
            <button className="btn-gold text-lg" disabled={turns >= 10} onClick={() => onTurn(turns + 1)}>🚴 حرّك الدواسة دورة</button>
            <button className="btn-ghost" disabled={turns === 0} onClick={() => onTurn(0)}>↺ من جديد</button>
          </div>
          <table className="mx-auto text-sm">
            <tbody>
              <tr><th className="px-3 py-1 text-right">دورات الدواسة (مسنن أمامي 40 سناً)</th><td className="text-xl font-black text-rose-700">{turns}</td></tr>
              <tr><th className="px-3 py-1 text-right">دورات العجل الخلفي (مسنن خلفي 20 سناً)</th><td className="text-xl font-black text-royal-700">{turns * 2}</td></tr>
            </tbody>
          </table>
        </>
      ) : (
        <p className="rounded-xl bg-gold-50 p-3 font-bold text-gold-800">ركّبتم {done} من {PARTS.length}. اختاروا الخطوة التالية من البطاقات، فتظهر قطعتها على الرسم.</p>
      )}
    </div>
  );
}
