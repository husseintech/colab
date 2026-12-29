import type { DomainKey } from "@/lib/site";
import { DOMAIN_TONE } from "./icons";

export const RING_C = 250;
export const RING_R = 206;
const W = 58;
/** ذراع كل مجال: يبدأ تحت الذراع السابق وينتهي فوق التالي، كالأيدي المتشابكة في الشعار */
export const RING_START = [-90, 0, 90, 180];
export const RING_SPAN = 100;

const pt = (deg: number) => {
  const a = (deg * Math.PI) / 180;
  return `${(RING_C + RING_R * Math.cos(a)).toFixed(2)} ${(RING_C + RING_R * Math.sin(a)).toFixed(2)}`;
};
const arc = (from: number, to: number) => `M ${pt(from)} A ${RING_R} ${RING_R} 0 0 1 ${pt(to)}`;

/** موضع أيقونة المجال على الذراع بالنسبة المئوية من مربع الحلقة */
export function ringIconPos(i: number) {
  const a = ((RING_START[i] + RING_SPAN / 2) * Math.PI) / 180;
  return { left: `${((RING_C + RING_R * Math.cos(a)) / 5).toFixed(2)}%`, top: `${((RING_C + RING_R * Math.sin(a)) / 5).toFixed(2)}%` };
}

function Arm({ i, hex, gap, headOnly = false }: { i: number; hex: string; gap: string; headOnly?: boolean }) {
  const from = RING_START[i];
  const to = from + RING_SPAN;
  return (
    <>
      <path d={arc(to - 14, to)} stroke={gap} strokeWidth={W + 14} strokeLinecap="round" fill="none" />
      <path d={arc(headOnly ? to - 40 : from, to)} stroke={hex} strokeWidth={W} strokeLinecap={headOnly ? "butt" : "round"} fill="none" />
      {headOnly && <path d={arc(to - 1, to)} stroke={hex} strokeWidth={W} strokeLinecap="round" fill="none" />}
    </>
  );
}

/**
 * الأذرع الأربع تدخل من خارج الإطار وتلتقي في حلقة واحدة (الحركة في globals.css ‎.ring-arm-*).
 * gap: لون الخلفية الذي يفصل بين الأذرع المتراكبة.
 */
export default function RingArms({ domains, gap = "#fff", onSelect }: { domains: DomainKey[]; gap?: string; onSelect?: (d: DomainKey) => void }) {
  const arm = (i: number, headOnly = false) => (
    <g
      key={`${i}${headOnly}`}
      className={`ring-arm ring-arm-${i} ${onSelect ? "pointer-events-auto cursor-pointer" : ""}`}
      onClick={onSelect ? () => onSelect(domains[i]) : undefined}
    >
      <Arm i={i} hex={DOMAIN_TONE[domains[i]].hex} gap={gap} headOnly={headOnly} />
    </g>
  );
  return (
    <svg viewBox="0 0 500 500" className="pointer-events-none absolute inset-0 h-full w-full overflow-visible" aria-hidden>
      {/* إطار موحّد يفصل الحلقة عن الصورة خلفها */}
      <circle className="ring-late" cx={RING_C} cy={RING_C} r={RING_R} stroke={gap} strokeWidth={W + 14} fill="none" />
      {[3, 2, 1, 0].map((i) => arm(i))}
      {arm(3, true)}
    </svg>
  );
}
