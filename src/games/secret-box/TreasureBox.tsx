"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * صندوق الكنز: غطاء ثلاثي الأبعاد يُفتح للخلف، وست خانات للأرقام السرية على واجهته.
 * digits: الرقم المكشوف أو null للمخفي — scramble: وميض أرقام عشوائية عند الخطأ.
 */
export default function TreasureBox({
  digits,
  open = false,
  shake = false,
  scramble = false,
  justRevealed = -1,
  className,
}: {
  digits: (number | null)[];
  open?: boolean;
  shake?: boolean;
  scramble?: boolean;
  justRevealed?: number;
  className?: string;
}) {
  const [flick, setFlick] = useState<number[]>(() => digits.map(() => 0));
  useEffect(() => {
    if (!scramble) return;
    const t = setInterval(() => setFlick(digits.map(() => Math.floor(Math.random() * 10))), 70);
    return () => clearInterval(t);
  }, [scramble, digits]);

  return (
    <div className={cn("relative mx-auto h-[270px] w-[320px] max-w-full", shake && "zq-shake", className)} style={{ perspective: 1100 }}>
      {/* أشعة ذهبية خلف الصندوق */}
      <div
        className="zq-rays pointer-events-none absolute left-1/2 top-[110px] -z-10 h-[620px] w-[620px] -translate-x-1/2 -translate-y-1/2 rounded-full transition-opacity duration-1000"
        style={{
          opacity: open ? 0.9 : 0,
          background: "repeating-conic-gradient(from 0deg, rgba(255,214,64,.55) 0deg 8deg, rgba(255,214,64,0) 8deg 22deg)",
          WebkitMaskImage: "radial-gradient(circle, #000 18%, transparent 68%)",
          maskImage: "radial-gradient(circle, #000 18%, transparent 68%)",
        }}
      />

      {/* وهج الداخل + العملات */}
      <div
        className="absolute left-3 right-3 z-[1] flex items-end justify-center overflow-hidden rounded-t-[40px] text-3xl transition-opacity duration-700"
        style={{ bottom: 150, height: 44, opacity: open ? 1 : 0, background: "radial-gradient(ellipse at 50% 100%, #fff6b0 0%, #ffc107 55%, #b8860b 100%)" }}
      >
        <span className="-mb-1 tracking-tighter">🪙💎🪙🪙💎🪙</span>
      </div>

      {/* القاعدة */}
      <div
        className="absolute inset-x-0 bottom-0 z-[2] rounded-b-[22px] rounded-t-lg shadow-[0_18px_30px_rgba(0,0,0,.35)]"
        style={{
          height: 150,
          background:
            "repeating-linear-gradient(90deg, rgba(0,0,0,.10) 0 2px, transparent 2px 38px), linear-gradient(180deg, #9a5a22 0%, #6b3a14 55%, #4b280d 100%)",
          border: "3px solid #3b2008",
        }}
      >
        {/* أحزمة ذهبية */}
        {["left-2", "right-2"].map((p) => (
          <div key={p} className={cn("absolute inset-y-0 w-6", p)} style={{ background: "linear-gradient(90deg,#8a6200,#ffd54a 45%,#c79100)", borderInline: "2px solid #6b4a00" }}>
            <span className="absolute left-1/2 top-3 h-2 w-2 -translate-x-1/2 rounded-full bg-amber-900/60" />
            <span className="absolute bottom-3 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-amber-900/60" />
          </div>
        ))}
        {/* لوحة الأرقام السرية */}
        <div className="absolute left-1/2 top-[26px] flex -translate-x-1/2 gap-1.5 rounded-2xl border-[3px] border-amber-400 bg-black/55 p-2 shadow-inner" dir="ltr">
          {digits.map((d, i) => {
            const shown = scramble ? flick[i] : d;
            return (
              <div
                key={i}
                className={cn(
                  "grid h-14 w-9 place-items-center rounded-lg border-2 font-display text-3xl font-black",
                  scramble
                    ? "border-rose-400 bg-rose-900/60 text-rose-300"
                    : d === null
                      ? "border-amber-700/60 bg-slate-900/70 text-amber-200/40"
                      : "border-amber-300 bg-gradient-to-b from-amber-100 to-amber-300 text-amber-900 shadow-[0_0_14px_rgba(255,200,0,.9)]",
                  justRevealed === i && !scramble && "animate-pop",
                )}
              >
                {shown === null ? "؟" : shown}
              </div>
            );
          })}
        </div>
        <div className="absolute inset-x-0 bottom-3 text-center text-2xl opacity-90">{open ? "🔓" : "🔒"}</div>
      </div>

      {/* الغطاء ثلاثي الأبعاد */}
      <div
        className="absolute inset-x-0 z-[3]"
        style={{
          bottom: 148,
          height: 100,
          transformOrigin: "50% 100%",
          transformStyle: "preserve-3d",
          transform: open ? "rotateX(112deg)" : "rotateX(0deg)",
          transition: "transform 1.5s cubic-bezier(.3,1.4,.5,1)",
        }}
      >
        <div
          className="absolute inset-0 overflow-hidden"
          style={{
            borderRadius: "130px 130px 10px 10px / 100px 100px 10px 10px",
            background:
              "repeating-linear-gradient(90deg, rgba(0,0,0,.10) 0 2px, transparent 2px 38px), linear-gradient(180deg, #c07a35 0%, #8a4f1c 60%, #6b3a14 100%)",
            border: "3px solid #3b2008",
            boxShadow: "inset 0 10px 18px rgba(255,255,255,.25)",
          }}
        >
          {["left-2", "right-2"].map((p) => (
            <div key={p} className={cn("absolute inset-y-0 w-6", p)} style={{ background: "linear-gradient(90deg,#8a6200,#ffd54a 45%,#c79100)", borderInline: "2px solid #6b4a00" }} />
          ))}
          <div className="absolute inset-x-0 bottom-0 h-3" style={{ background: "linear-gradient(180deg,#ffd54a,#b8860b)" }} />
          {/* قفل ذهبي */}
          <div className="absolute bottom-0 left-1/2 grid h-9 w-8 -translate-x-1/2 place-items-center rounded-b-lg rounded-t-md border-2 border-amber-800 bg-gradient-to-b from-amber-200 to-amber-500 shadow">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-900" />
          </div>
        </div>
      </div>
    </div>
  );
}
