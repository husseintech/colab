"use client";

import { useState } from "react";
import type { SimKind } from "@/lib/lab/activities";
import { cn } from "@/lib/utils";

type P = { sim: SimKind; get: (key: string, def?: number) => number; set: (key: string, value: number) => void };

function Choice({ labels, value, onPick }: { labels: string[]; value: number; onPick: (i: number) => void }) {
  return (
    <div className="flex flex-wrap justify-center gap-2">
      {labels.map((l, i) => <button key={l} onClick={() => onPick(i)} className={value === i ? "btn-primary" : "btn-ghost"}>{l}</button>)}
    </div>
  );
}

/** شريط تمرير يرسل القيمة للزملاء عند رفع الإصبع */
function Slider({ label, min, max, value, onCommit }: { label: string; min: number; max: number; value: number; onCommit: (v: number) => void }) {
  const [drag, setDrag] = useState<number | null>(null);
  const commit = () => { if (drag !== null) { onCommit(drag); setDrag(null); } };
  return (
    <label className="block text-sm font-bold text-slate-700">
      {label}: <b>{drag ?? value}</b>
      <input type="range" dir="ltr" className="mt-2 w-full" min={min} max={max} value={drag ?? value} onChange={(e) => setDrag(Number(e.target.value))} onPointerUp={commit} onKeyUp={commit} onBlur={commit} />
    </label>
  );
}

function Lamp({ level }: { level: number }) {
  return <div className="mx-auto grid h-32 w-32 place-items-center rounded-full text-6xl transition-all" style={{ background: `rgba(250, 204, 21, ${level})`, boxShadow: level > 0.05 ? `0 0 ${level * 70}px rgba(250,204,21,${level})` : "none" }}>💡</div>;
}

const BRAILLE: Record<string, string> = Object.fromEntries("abcdefghijklmnopqrstuvwxyz".split("").map((c, i) => [c, "⠁⠃⠉⠙⠑⠋⠛⠓⠊⠚⠅⠇⠍⠝⠕⠏⠟⠗⠎⠞⠥⠧⠺⠭⠽⠵"[i]]));

function Bytes() {
  const [n, setN] = useState("16");
  const [u, setU] = useState(3);
  const bytes = (Number(n) || 0) * 1024 ** u;
  return (
    <div className="space-y-3 text-center">
      <div className="flex justify-center gap-2">
        <input aria-label="السعة" className="input max-w-32 text-center" inputMode="decimal" value={n} onChange={(e) => setN(e.target.value)} />
        <select aria-label="الوحدة" className="input max-w-40" value={u} onChange={(e) => setU(Number(e.target.value))}>
          {["بايت", "كيلوبايت", "ميجابايت", "جيجابايت", "تيرابايت"].map((x, i) => <option key={x} value={i}>{x}</option>)}
        </select>
      </div>
      <p className="font-black text-royal-800">= <span dir="ltr">{bytes.toLocaleString("en-US")}</span> بايت = <span dir="ltr">{(bytes * 8).toLocaleString("en-US")}</span> بت</p>
    </div>
  );
}

function Password() {
  const [s, setS] = useState("");
  const checks: [string, boolean][] = [["8 رموز فأكثر", s.length >= 8], ["حرف كبير", /[A-Z]/.test(s)], ["حرف صغير", /[a-z]/.test(s)], ["رقم", /\d/.test(s)], ["علامة ترقيم", /[^A-Za-z0-9\s]/.test(s)], ["ليست كلمة شائعة", !!s && !/^(password|123456|12345678|1234|qwert)/i.test(s)]];
  return (
    <div className="space-y-3">
      <p className="rounded-xl bg-amber-50 p-3 text-sm font-bold text-amber-800">جرّبوا كلمة تجريبية فقط، لا كلمة مروركم الحقيقية. ما تكتبونه هنا لا يُحفظ ولا يُرسل.</p>
      <p dir="ltr" className="text-sm text-slate-500">My brother was born at Nablus Hospital at 6:30pm → Mbwb@NH@6:30pm</p>
      <input dir="ltr" aria-label="كلمة تجريبية" className="input text-center" autoComplete="off" value={s} onChange={(e) => setS(e.target.value)} />
      <div className="flex flex-wrap gap-2">{checks.map(([l, ok]) => <span key={l} className={cn("chip", ok ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-500")}>{ok ? "✓" : "○"} {l}</span>)}</div>
    </div>
  );
}

function Braille() {
  const [name, setName] = useState("rasha");
  return (
    <div className="space-y-3 text-center">
      <input dir="ltr" aria-label="الاسم بالإنجليزية" className="input text-center" maxLength={12} value={name} onChange={(e) => setName(e.target.value.toLowerCase().replace(/[^a-z ]/g, ""))} placeholder="your name" />
      <div dir="ltr" className="flex flex-wrap justify-center gap-3">
        {name.split("").map((c, i) => <div key={i} className="rounded-xl bg-slate-100 px-4 py-2"><div className="text-6xl">{BRAILLE[c] ?? "⠀"}</div><div className="font-bold">{c}</div></div>)}
      </div>
    </div>
  );
}

/** ماذا يفعل الطالب في كل تجربة */
export const HOWTO: Record<SimKind, string> = {
  pulley: "اضغطوا على عدد الحبال واحداً بعد الآخر، وقارنوا القوة اللازمة وطول الحبل المسحوب.",
  bike: "اضغطوا «حرّك الدواسة دورة» عدة مرات، وعدّوا دورات العجل الخلفي.",
  broom: "حرّكوا الشريط لزيادة عدد اللفات، وراقبوا قوة السحب.",
  dimmer: "حرّكوا شريط المقاومة المتغيرة يميناً ويساراً، وراقبوا ضوء LED وقيمة التيار.",
  sensor: "اضغطوا زر لمس السلكين ثم ارفعوا الإصبع، وراقبوا LED.",
  switch: "أغلقوا المفتاح ثم افتحوه، وراقبوا المصباح والرقم الظاهر.",
  bits: "اضغطوا على أي دارة لتشغيلها (1) أو إطفائها (0). تقاسموا الدارات الثماني وكوّنوا الحرف المطلوب.",
  bytes: "اكتبوا رقماً، واختاروا وحدته، واقرؤوا قيمته بالبايت والبت.",
  ports: "تأملوا الأجهزة، وتشاوروا: أي منفذ يحتاجه كل جهاز؟",
  password: "اكتبوا كلمة تجريبية، واجعلوا كل علامات القوة خضراء.",
  thermo: "اختاروا مكان الميزان (شمس، ثلاجة، ظل)، وراقبوا ارتفاع السائل في الشفاطة.",
  pressure: "اختاروا حالة الجسم، وسجلوا القراءة في كل مرة ثم قارنوا.",
  sugar: "اقرؤوا المعدل المذكور في الكتاب، وقارنوه بالقراءات التي صنفتموها.",
  braille: "اكتبوا اسمكم بالأحرف الإنجليزية، وتأملوا نقاط بريل لكل حرف.",
};

export default function Sim({ sim, get, set }: P) {
  if (sim === "bytes") return <Bytes />;
  if (sim === "password") return <Password />;
  if (sim === "braille") return <Braille />;
  if (sim === "pulley") {
    const n = get("x:ropes", 1) || 1;
    return (
      <div className="space-y-3 text-center">
        <Choice labels={["باليد / بكرة ثابتة", "بكرة متحركة (حبلان)", "3 حبال", "4 حبال"]} value={n - 1} onPick={(i) => set("x:ropes", i + 1)} />
        <p className="text-6xl">{"🛞".repeat(n)}<br />🥫</p>
        <p className="font-black text-royal-800">ثقل العلبة 12 نيوتن • القوة اللازمة ≈ {(12 / n).toFixed(0)} نيوتن • لرفعها 10 سم نسحب {10 * n} سم</p>
        <p className="text-xs text-slate-500">نموذج مثالي يهمل الاحتكاك ووزن البكرة.</p>
      </div>
    );
  }
  if (sim === "broom") {
    const n = get("x:loops", 1) || 1;
    return (
      <div className="space-y-3 text-center">
        <Slider label="عدد اللفات" min={1} max={6} value={n} onCommit={(v) => set("x:loops", v)} />
        <p className="text-5xl">🧹 {"〰️".repeat(n)} 🧹</p>
        <p className="font-black text-royal-800">قوة السحب اللازمة تقريباً: {Math.round(100 / (2 * n))}% من قوة الزميلين</p>
      </div>
    );
  }
  if (sim === "dimmer") {
    const k = get("x:pot", 0);
    const mA = ((9 - 2) / (100 + k * 1000)) * 1000;
    return (
      <div className="space-y-3 text-center">
        <Lamp level={Math.min(1, Math.sqrt(mA / 70))} />
        <Slider label="المقاومة المتغيرة (كيلو أوم)" min={0} max={22} value={k} onCommit={(v) => set("x:pot", v)} />
        <p className="font-black text-royal-800">التيار ≈ {mA.toFixed(mA < 1 ? 2 : 1)} ملي أمبير</p>
        {k === 0 && <p className="text-xs text-amber-700">انتبهوا: بدون المقاومة المتغيرة يكون التيار مرتفعاً (≈70 mA) وهو فوق الحد المعتاد للـ LED.</p>}
      </div>
    );
  }
  if (sim === "sensor") {
    const on = get("x:touch");
    return (
      <div className="space-y-3 text-center">
        <Lamp level={on ? 1 : 0} />
        <button className={on ? "btn-danger" : "btn-gold"} onClick={() => set("x:touch", on ? 0 : 1)}>{on ? "ارفع إصبعك" : "🖐️ المس السلكين (أ) و(ب)"}</button>
        <p className="font-bold text-royal-800">{on ? "يمر تيار صغير عبر الجلد إلى القاعدة B، فيضخمه الترانزستور ويضيء LED" : "الدارة مفتوحة عند (أ) و(ب): لا تيار في القاعدة، والـ LED مطفأ"}</p>
      </div>
    );
  }
  if (sim === "switch") {
    const on = get("x:on");
    return (
      <div className="space-y-3 text-center">
        <Lamp level={on ? 1 : 0} />
        <Choice labels={["افتح المفتاح", "أغلق المفتاح"]} value={on} onPick={(i) => set("x:on", i)} />
        <p className="font-display text-5xl font-black text-royal-900">{on}</p>
      </div>
    );
  }
  if (sim === "bits") {
    const bits = Array.from({ length: 8 }, (_, i) => get(`x:b${i}`));
    const dec = parseInt(bits.join(""), 2);
    return (
      <div className="space-y-3 text-center">
        <div dir="ltr" className="grid grid-cols-4 gap-2 sm:grid-cols-8">
          {bits.map((b, i) => <button key={i} aria-label={`الدارة ${i + 1}`} onClick={() => set(`x:b${i}`, b ? 0 : 1)} className={cn("rounded-xl py-4 text-3xl font-black", b ? "bg-gold-300" : "bg-slate-200")}>{b ? "💡" : "⚫"}<br />{b}</button>)}
        </div>
        <p className="font-black text-royal-800">البايت: <span dir="ltr">{bits.join("")}</span> = {dec} بالعشري {dec >= 32 && dec <= 126 && <>= الرمز <span dir="ltr">«{String.fromCharCode(dec)}»</span></>}</p>
        <p className="text-sm text-slate-500">تحدي المجموعة: كوّنوا الحرف A (01000001) ثم الرقم 9 (00111001).</p>
      </div>
    );
  }
  if (sim === "thermo") {
    const p = get("x:place", 2);
    const h = [80, 12, 40][p];
    return (
      <div className="space-y-3 text-center">
        <Choice labels={["☀️ تحت الشمس", "🧊 في الثلاجة", "🌳 في الظل"]} value={p} onPick={(i) => set("x:place", i)} />
        <div className="relative mx-auto h-56 w-24">
          <div className="absolute left-1/2 top-0 h-40 w-3 -translate-x-1/2 overflow-hidden rounded bg-slate-100 ring-1 ring-slate-400"><div className="absolute bottom-0 w-full bg-rose-600 transition-all duration-1000" style={{ height: `${h}%` }} /></div>
          <div className="absolute bottom-0 h-20 w-24 overflow-hidden rounded-b-2xl rounded-t-3xl bg-rose-100 ring-2 ring-slate-400"><div className="absolute bottom-0 h-1/3 w-full bg-rose-500" /></div>
        </div>
        <p className="text-sm text-slate-500">راقبوا ارتفاع السائل في الشفاطة.</p>
      </div>
    );
  }
  if (sim === "pressure") {
    const a = get("x:act");
    const r = [["112", "74"], ["118", "78"], ["138", "82"]][a];
    return (
      <div className="space-y-3 text-center">
        <Choice labels={["🪑 جالس مرتاح", "🧍 واقف", "🏃 بعد الجري"]} value={a} onPick={(i) => set("x:act", i)} />
        <div dir="ltr" className="mx-auto w-fit rounded-2xl bg-slate-900 px-8 py-4 font-mono text-4xl text-emerald-300">{r[0]} / {r[1]}</div>
        <p className="text-xs text-slate-500">قراءات افتراضية للتعلم، وليست قياساً طبياً.</p>
      </div>
    );
  }
  if (sim === "bike") return null; // لها طاولة تركيب خاصة
  if (sim === "ports") return <p className="text-center text-6xl">🖥️🔌🖱️⌨️🔊</p>;
  return <p className="text-center font-bold text-royal-800">المعدل المذكور في الكتاب: 70 – 110 ملغم%. التشخيص من اختصاص الطبيب.</p>;
}
