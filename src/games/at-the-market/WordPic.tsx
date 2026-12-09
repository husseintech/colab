import { WORD_MAP } from "@/lib/market-words";
import { cn } from "@/lib/utils";

/** رسوم SVG بسيطة للكلمات التي لا يوجد لها إيموجي مناسب */
const SVGS: Record<string, React.ReactNode> = {
  figs: (
    <>
      <path d="M32 7c5 0 5 7 9 17 5 12 9 17 9 25 0 8-8 12-18 12S14 57 14 49c0-8 4-13 9-25 4-10 4-17 9-17z" fill="#6b3a8c" />
      <path d="M32 7c5 0 5 7 9 17-3-2-6-3-9-3s-6 1-9 3c4-10 4-17 9-17z" fill="#8e5bb0" />
      <rect x="29.5" y="2" width="5" height="9" rx="2.5" fill="#5a7d2a" />
      <ellipse cx="26" cy="40" rx="4" ry="9" fill="#fff" opacity=".18" />
    </>
  ),
  dates: (
    <>
      <ellipse cx="20" cy="38" rx="9" ry="15" fill="#7a3b17" transform="rotate(-18 20 38)" />
      <ellipse cx="44" cy="36" rx="9" ry="15" fill="#8b4720" transform="rotate(16 44 36)" />
      <ellipse cx="32" cy="42" rx="9.5" ry="16" fill="#6a300f" />
      <ellipse cx="29" cy="36" rx="2.5" ry="7" fill="#fff" opacity=".22" />
      <path d="M32 6c-2 6-8 8-14 8 4 2 8 4 14 4 6 0 10-2 14-4-6 0-12-2-14-8z" fill="#3f8f3a" />
    </>
  ),
  kunafeh: (
    <>
      <circle cx="32" cy="34" r="27" fill="#b9bcc2" />
      <circle cx="32" cy="34" r="24" fill="#f2a63a" />
      <circle cx="32" cy="34" r="19" fill="#f7bd54" />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => (
        <line key={k} x1="32" y1="34" x2={32 + 22 * Math.cos((k * Math.PI) / 4)} y2={34 + 22 * Math.sin((k * Math.PI) / 4)} stroke="#e08a1d" strokeWidth="1.5" opacity=".6" />
      ))}
      <circle cx="32" cy="34" r="6" fill="#d97a12" />
      {[[22, 22], [44, 24], [20, 44], [42, 46], [32, 18], [32, 50]].map(([x, y], k) => (
        <circle key={k} cx={x} cy={y} r="2.4" fill="#7cb342" />
      ))}
    </>
  ),
  peas: (
    <>
      <path d="M6 40C8 22 26 12 58 20c-4 18-24 32-52 20z" fill="#5fa83a" />
      <path d="M6 40C8 22 26 12 58 20" fill="none" stroke="#3d7d22" strokeWidth="2.5" />
      {[[18, 30], [30, 28], [42, 27], [52, 24]].map(([x, y], k) => (
        <circle key={k} cx={x} cy={y} r="6.5" fill="#9ed16a" stroke="#6aa63a" strokeWidth="1.5" />
      ))}
    </>
  ),
  chips: (
    <>
      <path d="M12 10h40l-3 46H15z" fill="#e53935" />
      <path d="M12 10l4 5 4-5 4 5 4-5 4 5 4-5 4 5 4-5 4 5 4-5" fill="none" stroke="#b71c1c" strokeWidth="2" />
      <circle cx="32" cy="34" r="12" fill="#ffd54f" stroke="#f9a825" strokeWidth="2" />
      <circle cx="28" cy="31" r="1.6" fill="#f9a825" />
      <circle cx="35" cy="37" r="1.6" fill="#f9a825" />
      <circle cx="36" cy="29" r="1.6" fill="#f9a825" />
    </>
  ),
  flour: (
    <>
      <path d="M14 14c0-5 36-5 36 0l5 38c0 6-46 6-46 0z" fill="#e8d5a8" />
      <path d="M14 14c0 4 36 4 36 0" fill="none" stroke="#c9b27c" strokeWidth="2" />
      <path d="M32 24v26" stroke="#b08a2e" strokeWidth="2" />
      {[30, 36, 42].map((y) => (
        <g key={y}>
          <ellipse cx="27" cy={y} rx="3" ry="5" fill="#d4a62f" transform={`rotate(-35 27 ${y})`} />
          <ellipse cx="37" cy={y} rx="3" ry="5" fill="#d4a62f" transform={`rotate(35 37 ${y})`} />
        </g>
      ))}
    </>
  ),
  sugar: (
    <>
      <rect x="8" y="34" width="22" height="22" rx="3" fill="#fff" stroke="#9fb4c8" strokeWidth="2" />
      <rect x="32" y="34" width="22" height="22" rx="3" fill="#fff" stroke="#9fb4c8" strokeWidth="2" />
      <rect x="20" y="12" width="22" height="22" rx="3" fill="#fff" stroke="#9fb4c8" strokeWidth="2" />
      {[[14, 40], [40, 42], [26, 18], [24, 48]].map(([x, y], k) => (
        <circle key={k} cx={x} cy={y} r="1.3" fill="#b8c9d9" />
      ))}
    </>
  ),
  oil: (
    <>
      <rect x="25" y="4" width="14" height="10" rx="3" fill="#2e7d32" />
      <path d="M26 14h12v8c8 4 10 8 10 16v16c0 4-4 6-8 6H24c-4 0-8-2-8-6V38c0-8 2-12 10-16z" fill="#fbc02d" />
      <path d="M26 14h12v8c8 4 10 8 10 16" fill="none" stroke="#f9a825" strokeWidth="2" />
      <rect x="20" y="34" width="24" height="14" rx="3" fill="#fff8e1" />
      <circle cx="32" cy="41" r="4" fill="#7cb342" />
      <ellipse cx="23" cy="38" rx="2" ry="9" fill="#fff" opacity=".35" />
    </>
  ),
  yogurt: (
    <>
      <path d="M12 22h40l-5 36H17z" fill="#fff" stroke="#90a4ae" strokeWidth="2" />
      <path d="M13.5 32h37l-1.5 10H15z" fill="#4fc3f7" />
      <ellipse cx="32" cy="22" rx="20" ry="6" fill="#f5f5f5" stroke="#90a4ae" strokeWidth="2" />
      <ellipse cx="32" cy="21" rx="14" ry="3.5" fill="#fffde7" />
      <circle cx="44" cy="10" r="4" fill="#e53935" />
      <path d="M44 6c1-3 3-4 5-4" stroke="#3f8f3a" strokeWidth="2" fill="none" />
    </>
  ),
  jam: (
    <>
      <rect x="14" y="8" width="36" height="12" rx="3" fill="#d32f2f" />
      <path d="M14 20h36v6c4 3 4 6 4 10v16c0 5-3 7-7 7H17c-4 0-7-2-7-7V36c0-4 0-7 4-10z" fill="#c2185b" opacity=".9" />
      <path d="M14 20h36v6c4 3 4 6 4 10v16" fill="none" stroke="#ad1457" strokeWidth="2" />
      <rect x="18" y="34" width="28" height="14" rx="3" fill="#fff8e1" />
      <circle cx="32" cy="41" r="4.5" fill="#e53935" />
      <ellipse cx="17" cy="40" rx="2" ry="10" fill="#fff" opacity=".3" />
    </>
  ),
};

/** يرسم صورة الكلمة (إيموجي أو SVG) */
export default function WordPic({ id, size = 112, className }: { id: string; size?: number; className?: string }) {
  const w = WORD_MAP[id];
  if (!w) return null;
  if (w.emoji) {
    const n = w.n ?? 1;
    return (
      <span className={cn("inline-flex select-none items-center justify-center leading-none", className)} style={{ fontSize: n > 1 ? size * 0.62 : size * 0.85, height: size, minWidth: size }} aria-hidden>
        {Array.from({ length: n }, (_, k) => (
          <span key={k} style={{ marginInlineStart: k ? -size * 0.06 : 0 }}>{w.emoji}</span>
        ))}
      </span>
    );
  }
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} className={cn("select-none", className)} aria-hidden>
      {SVGS[id]}
    </svg>
  );
}
