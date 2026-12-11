"use client";

import { useState } from "react";

type Init = { name: string; grade: string; game: string; rank: number; points: string };
const RANKS = ["", "المركز الأول", "المركز الثاني", "المركز الثالث"];

function today() {
  return new Date().toLocaleDateString("ar-EG", { year: "numeric", month: "long", day: "numeric" });
}

export default function CertificateEditor({ initial }: { initial: Init }) {
  const rankTxt = RANKS[initial.rank] ?? `المركز ${initial.rank}`;
  const [f, setF] = useState({
    ministry: "دولة فلسطين — وزارة التربية والتعليم",
    school: "مدرسة ذكور المنصور الأساسية",
    heading: "شهادة تقدير",
    intro: "تتقدم إدارة المدرسة بخالص الشكر والتقدير للطالب المتميز",
    name: initial.name,
    grade: initial.grade ? `الصف ${initial.grade}` : "",
    body: `وذلك لحصوله على ${rankTxt} في لعبة «${initial.game || "الألعاب التعليمية"}»${initial.points ? ` بمجموع ${initial.points} نقطة` : ""} ضمن مبادرة «قيمة التعاون»، متمنين له دوام التميّز والنجاح.`,
    date: today(),
    signer1: "مدير المدرسة",
    signer1Name: "حسين حمامده",
    signer2: "المعلم المشرف",
    signer2Name: "",
    color: "#1e3a8a",
  });
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF((p) => ({ ...p, [k]: e.target.value }));

  return (
    <div className="min-h-screen bg-slate-100">
      <style>{`
        @page { size: A4 landscape; margin: 0; }
        @media print {
          html, body { background: #fff !important; }
          .no-print { display: none !important; }
          .cert-grid { display: block !important; padding: 0 !important; max-width: none !important; }
          .cert { box-shadow: none !important; zoom: 1 !important; width: 1123px !important; height: 793px !important; margin: 0 !important; break-inside: avoid; }
        }
        .cert { width: 1123px; height: 794px; max-width: none; zoom: 0.7; }
      `}</style>

      <div className="cert-grid mx-auto grid max-w-6xl gap-4 p-4 lg:grid-cols-[320px_1fr]" dir="rtl">
        <div className="no-print card space-y-3 self-start p-4 text-sm">
          <div className="font-display text-lg font-black text-royal-900">✏️ تعديل الشهادة</div>
          {([
            ["name", "اسم الطالب"],
            ["grade", "الصف"],
            ["heading", "عنوان الشهادة"],
            ["intro", "عبارة التقديم"],
            ["date", "التاريخ"],
            ["signer1", "المسمّى الأول"],
            ["signer1Name", "اسم الأول"],
            ["signer2", "المسمّى الثاني"],
            ["signer2Name", "اسم الثاني"],
            ["school", "اسم المدرسة"],
            ["ministry", "ترويسة الوزارة"],
          ] as const).map(([k, l]) => (
            <div key={k}>
              <label className="label">{l}</label>
              <input className="input" value={f[k]} onChange={set(k)} />
            </div>
          ))}
          <div>
            <label className="label">نص الشهادة</label>
            <textarea className="input" rows={5} value={f.body} onChange={set("body")} />
          </div>
          <div>
            <label className="label">لون الزخرفة</label>
            <input type="color" value={f.color} onChange={set("color")} className="h-10 w-full" />
          </div>
          <button className="btn-primary w-full" onClick={() => window.print()}>🖨️ طباعة الشهادة</button>
          <p className="text-xs leading-6 text-slate-500">عند الطباعة اختر: ورق A4، اتجاه أفقي، وفعّل «رسومات الخلفية».</p>
        </div>

        <div className="cert-wrap">
          <div
            className="cert relative mx-auto bg-white shadow-xl"
            style={{ border: `14px double ${f.color}`, outline: `3px solid #c9a227`, outlineOffset: "-26px", fontFamily: "var(--font-naskh)" }}
          >
            {(["top-3 right-3", "top-3 left-3", "bottom-3 right-3", "bottom-3 left-3"]).map((p) => (
              <span key={p} className={`absolute ${p} text-4xl`} style={{ color: "#c9a227" }}>❖</span>
            ))}
            <div className="absolute inset-0 flex flex-col items-center px-24 py-14 text-center">
              <div className="flex w-full items-start justify-between text-base font-bold" style={{ color: f.color }}>
                <div className="leading-7">{f.ministry}<br />{f.school}</div>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/brand/logo.webp" alt="" className="h-24 w-24 rounded-full object-contain" />
                <div className="w-48 text-left text-sm opacity-70">مبادرة «قيمة التعاون»</div>
              </div>
              <h1 className="mt-2 text-7xl font-black" style={{ color: "#b8860b", fontFamily: "var(--font-ruqaa)" }}>{f.heading}</h1>
              <p className="mt-5 text-2xl" style={{ color: f.color }}>{f.intro}</p>
              <div className="mt-4 text-6xl font-black" style={{ color: f.color, fontFamily: "var(--font-ruqaa)" }}>{f.name || "اسم الطالب"}</div>
              {f.grade && <div className="mt-1 text-2xl font-bold text-slate-600">{f.grade}</div>}
              <p className="mt-5 max-w-3xl text-2xl leading-[2.6rem] text-slate-800">{f.body}</p>
              <div className="mt-auto flex w-full items-end justify-between text-xl">
                <div className="w-64"><div className="font-bold" style={{ color: f.color }}>{f.signer1}</div><div className="mt-1 text-slate-700">{f.signer1Name}</div><div className="mt-6 border-t border-slate-400" /></div>
                <div className="text-lg text-slate-600">التاريخ: {f.date}</div>
                <div className="w-64"><div className="font-bold" style={{ color: f.color }}>{f.signer2}</div><div className="mt-1 text-slate-700">{f.signer2Name || " "}</div><div className="mt-6 border-t border-slate-400" /></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
