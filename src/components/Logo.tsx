/** شعار المبادرة: أيادٍ متشابكة داخل نجمة ثمانية (رمز التعاون) */
export default function Logo({ className = "h-10 w-10" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      <defs>
        <linearGradient id="lg-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f1dd93" />
          <stop offset="1" stopColor="#c9921f" />
        </linearGradient>
      </defs>
      <g transform="translate(32 32)">
        <rect x="-22" y="-22" width="44" height="44" rx="6" fill="url(#lg-gold)" />
        <rect x="-22" y="-22" width="44" height="44" rx="6" fill="url(#lg-gold)" transform="rotate(45)" />
        <circle r="17" fill="#1f2f80" />
        <path d="M-10 3 q5 -10 10 0 q5 -10 10 0" fill="none" stroke="#f1dd93" strokeWidth="3" strokeLinecap="round" />
        <circle cx="-7" cy="-6" r="3.2" fill="#10b981" />
        <circle cx="7" cy="-6" r="3.2" fill="#f1dd93" />
        <path d="M-12 9 h24" stroke="#10b981" strokeWidth="2.5" strokeLinecap="round" />
      </g>
    </svg>
  );
}
