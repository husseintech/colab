import { cn } from "@/lib/utils";

/**
 * «زقزوق» — العصفور الكرتوني (رسم SVG بتدرّجات وظلال لإيحاء الأبعاد الثلاثة).
 * talking: يحرّك المنقار، flying: يرفرف بجناحيه بسرعة.
 */
export default function Zaqzoq({ size = 200, talking = false, flying = false, className }: { size?: number; talking?: boolean; flying?: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 220 230" width={size} height={size * (230 / 220)} className={cn("select-none overflow-visible", className)} aria-label="زقزوق">
      <defs>
        <radialGradient id="zq-body" cx="0.35" cy="0.28" r="0.85">
          <stop offset="0" stopColor="#fff0a0" />
          <stop offset="0.45" stopColor="#ffc726" />
          <stop offset="1" stopColor="#e07b00" />
        </radialGradient>
        <radialGradient id="zq-belly" cx="0.5" cy="0.35" r="0.75">
          <stop offset="0" stopColor="#fffbe6" />
          <stop offset="1" stopColor="#ffe08a" />
        </radialGradient>
        <linearGradient id="zq-wing" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#6fd3ff" />
          <stop offset="0.6" stopColor="#2a86e8" />
          <stop offset="1" stopColor="#1349a8" />
        </linearGradient>
        <linearGradient id="zq-beak" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffb347" />
          <stop offset="1" stopColor="#e65100" />
        </linearGradient>
        <radialGradient id="zq-eye" cx="0.4" cy="0.35" r="0.8">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#dfe9f5" />
        </radialGradient>
        <radialGradient id="zq-shadow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#000" stopOpacity="0.35" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* ظل الأرض */}
      {!flying && <ellipse cx="110" cy="222" rx="62" ry="9" fill="url(#zq-shadow)" />}

      <g className={flying ? "zq-bob-fast" : "zq-bob"}>
        {/* الذيل */}
        <path d="M92 190 Q80 218 62 224 Q86 224 100 205Z" fill="#e53935" />
        <path d="M110 192 Q110 222 104 230 Q126 222 122 192Z" fill="#43a047" />
        <path d="M128 190 Q140 218 158 224 Q134 224 120 205Z" fill="#1e88e5" />

        {/* الجناح الأيسر */}
        <g className={cn("zq-wing-l", flying && "zq-fast")} style={{ transformOrigin: "62px 128px" }}>
          <path d="M66 112 Q10 118 8 168 Q12 190 40 168 Q70 160 78 138Z" fill="url(#zq-wing)" />
          <path d="M28 150 Q40 142 58 144 M24 164 Q40 156 62 158" stroke="#bfe6ff" strokeWidth="3" strokeLinecap="round" fill="none" opacity=".7" />
        </g>
        {/* الجناح الأيمن */}
        <g className={cn("zq-wing-r", flying && "zq-fast")} style={{ transformOrigin: "158px 128px" }}>
          <path d="M154 112 Q210 118 212 168 Q208 190 180 168 Q150 160 142 138Z" fill="url(#zq-wing)" />
          <path d="M192 150 Q180 142 162 144 M196 164 Q180 156 158 158" stroke="#bfe6ff" strokeWidth="3" strokeLinecap="round" fill="none" opacity=".7" />
        </g>

        {/* الجسم */}
        <ellipse cx="110" cy="140" rx="64" ry="62" fill="url(#zq-body)" />
        <ellipse cx="110" cy="156" rx="40" ry="42" fill="url(#zq-belly)" />
        {/* ريش البطن */}
        <path d="M92 150 Q96 158 100 150 M110 160 Q114 168 118 160 M100 172 Q104 180 108 172" stroke="#f0c050" strokeWidth="2.5" strokeLinecap="round" fill="none" />

        {/* الرجلان */}
        <g stroke="#e65100" strokeWidth="5" strokeLinecap="round" fill="none">
          <path d="M92 196 V210 M92 210 L82 214 M92 210 L92 216 M92 210 L102 214" />
          <path d="M128 196 V210 M128 210 L118 214 M128 210 L128 216 M128 210 L138 214" />
        </g>

        {/* الرأس */}
        <circle cx="110" cy="84" r="54" fill="url(#zq-body)" />
        {/* العرف الملوّن */}
        <path d="M98 36 Q92 12 80 8 Q96 14 108 34Z" fill="#e53935" />
        <path d="M108 32 Q110 6 110 0 Q116 10 118 32Z" fill="#43a047" />
        <path d="M120 34 Q128 12 142 8 Q130 16 126 38Z" fill="#1e88e5" />
        {/* لمعة الرأس */}
        <ellipse cx="82" cy="52" rx="16" ry="9" fill="#fff" opacity=".45" transform="rotate(-30 82 52)" />

        {/* الخدّان */}
        <circle cx="72" cy="98" r="10" fill="#ff7a8a" opacity=".55" />
        <circle cx="148" cy="98" r="10" fill="#ff7a8a" opacity=".55" />

        {/* العينان */}
        {[88, 132].map((x) => (
          <g key={x}>
            <circle cx={x} cy="80" r="17" fill="url(#zq-eye)" stroke="#c9d6e6" strokeWidth="1.5" />
            <circle cx={x + 1} cy="82" r="9" fill="#2b1b0e" />
            <circle cx={x - 2} cy="78" r="3.6" fill="#fff" />
            <circle cx={x + 4} cy="86" r="1.8" fill="#fff" opacity=".8" />
            {/* الجفن للرمش */}
            <ellipse className="zq-blink" cx={x} cy="80" rx="18" ry="18" fill="#ffc726" style={{ transformOrigin: `${x}px 63px` }} />
          </g>
        ))}
        {/* الحاجبان */}
        <path d="M72 58 Q88 50 102 58 M118 58 Q132 50 148 58" stroke="#b86500" strokeWidth="3.5" strokeLinecap="round" fill="none" />

        {/* المنقار */}
        <path className={talking ? "zq-talk" : undefined} d="M98 108 Q110 130 122 108 Q110 116 98 108Z" fill="#c43e00" />
        <path d="M94 96 Q110 84 126 96 Q124 114 110 120 Q96 114 94 96Z" fill="url(#zq-beak)" />
        <path d="M100 94 Q110 90 118 94" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".5" fill="none" />
        <circle cx="105" cy="100" r="1.6" fill="#8a2c00" />
        <circle cx="115" cy="100" r="1.6" fill="#8a2c00" />
      </g>
    </svg>
  );
}
