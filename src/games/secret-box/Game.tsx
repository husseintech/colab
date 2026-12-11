"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { answerBonus, type GameProps } from "../registry";
import { cn } from "@/lib/utils";
import { makeCode, makeSix, problemText, solutionSteps, type Problem } from "./problems";
import { sfx, setMuted, speakAr, stopSpeaking, primeVoices, hasArabicVoice } from "./audio";
import TreasureBox from "./TreasureBox";
import Zaqzoq from "./Zaqzoq";

/* ===== الهدايا المقترحة (مناسبة لطلاب الصف الرابع؛ القسائم يُنفّذها المعلم) ===== */
type Gift = { icon: string; title: string; note: string; coupon: boolean };
const GIFTS: Gift[] = [
  { icon: "🏅", title: "وسام «العبقري الصغير» الذهبي", note: "وسام الأبطال في الضرب والقسمة", coupon: false },
  { icon: "🚀", title: "لقب «رائد فضاء الأرقام»", note: "لقب خاص تحمله طوال الأسبوع", coupon: false },
  { icon: "🏆", title: "كأس «بطل التحدي الذهبي»", note: "كأس لا يناله إلا الأذكياء المثابرون", coupon: false },
  { icon: "🎤", title: "قسيمة: تقديم فقرة في الإذاعة المدرسية", note: "اعرض هذه القسيمة على معلّمك لتنفيذها", coupon: true },
  { icon: "🧑‍🏫", title: "قسيمة: مساعد المعلم ليوم كامل", note: "اعرض هذه القسيمة على معلّمك لتنفيذها", coupon: true },
  { icon: "⚽", title: "قسيمة: ١٠ دقائق لعب حرّ مع أصدقائك", note: "اعرض هذه القسيمة على معلّمك لتنفيذها", coupon: true },
  { icon: "📚", title: "قسيمة: اختيار القصة التي يقرؤها المعلم للصف", note: "اعرض هذه القسيمة على معلّمك لتنفيذها", coupon: true },
  { icon: "🪑", title: "قسيمة: اختيار مقعدك المفضل لأسبوع", note: "اعرض هذه القسيمة على معلّمك لتنفيذها", coupon: true },
];

type Phase = "name" | "play" | "wrong" | "open";
type Seq = "shake" | "lid" | "fly" | "talk" | "gift";

const firstWord = (s?: string) => (s ?? "").trim().split(/\s+/)[0] ?? "";

export default function Game({ onFinish, studentName }: GameProps) {
  const [name, setName] = useState(() => firstWord(studentName));
  const [phase, setPhase] = useState<Phase>("name");
  const [problems, setProblems] = useState<Problem[]>([]);
  const [code, setCode] = useState<number[]>([]);
  const [step, setStep] = useState(0);
  const [revealed, setRevealed] = useState(0);
  const [typed, setTyped] = useState("");
  const [ok, setOk] = useState(false);
  const [restarts, setRestarts] = useState(0);
  const [scrambling, setScrambling] = useState(false);
  const [soundOn, setSoundOn] = useState(true);
  const [startedAt] = useState(() => Date.now());
  const qStart = useRef(0);
  const [bonus, setBonus] = useState(0);

  // مشهد الختام
  const [seq, setSeq] = useState<Seq>("shake");
  const [line, setLine] = useState(-1);
  const [talking, setTalking] = useState(false);
  const [giftOpen, setGiftOpen] = useState(false);
  const [gift, setGift] = useState<Gift | null>(null);
  const [stars, setStars] = useState<{ left: number; delay: number; size: number }[]>([]);
  const timers = useRef<number[]>([]);
  const cancelSpeech = useRef<() => void>(() => undefined);

  const later = useCallback((ms: number, fn: () => void) => {
    timers.current.push(window.setTimeout(fn, ms));
  }, []);

  useEffect(() => {
    qStart.current = Date.now();
    primeVoices();
    const t = timers.current;
    return () => {
      t.forEach(clearTimeout);
      cancelSpeech.current();
      stopSpeaking();
    };
  }, []);

  function newRun() {
    setProblems(makeSix());
    setCode(makeCode());
    setStep(0);
    setRevealed(0);
    setTyped("");
    setOk(false);
    setScrambling(false);
    setBonus(0);
    qStart.current = Date.now();
  }

  function begin() {
    if (!name.trim()) return;
    sfx.unlock();
    sfx.tap();
    newRun();
    setPhase("play");
  }

  const p = problems[step];

  function submit() {
    if (phase !== "play" || ok || !p || typed === "") return;
    if (Number(typed) === p.answer) {
      sfx.correct();
      later(250, () => sfx.reveal());
      setRevealed(step + 1);
      setBonus((x) => x + answerBonus(Date.now() - qStart.current, 8, 40000));
      setOk(true);
    } else {
      sfx.wrong();
      setPhase("wrong");
      setScrambling(true);
      later(1700, () => {
        setScrambling(false);
        setRevealed(0);
      });
    }
  }

  function press(d: string) {
    if (phase !== "play" || ok) return;
    sfx.tap();
    setTyped((t) => (t.length < 3 ? t + d : t));
  }

  // لوحة المفاتيح الفعلية
  useEffect(() => {
    if (phase !== "play") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return;
      if (/^[0-9]$/.test(e.key)) press(e.key);
      else if (e.key === "Backspace") setTyped((t) => t.slice(0, -1));
      else if (e.key === "Enter") { if (ok) nextStep(); else submit(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, ok, typed, step, problems]);

  function nextStep() {
    if (step + 1 >= 6) {
      openBox();
      return;
    }
    setStep(step + 1);
    setTyped("");
    setOk(false);
    qStart.current = Date.now();
  }

  function restart() {
    sfx.tap();
    setRestarts((r) => r + 1);
    newRun();
    setPhase("play");
  }

  /* ===== مشهد فتح الصندوق ===== */
  function openBox() {
    sfx.unlock();
    setPhase("open");
    setSeq("shake");
    sfx.rumble();
    later(1400, () => {
      setSeq("lid");
      sfx.open();
      setStars(Array.from({ length: 16 }, () => ({ left: 8 + Math.random() * 84, delay: Math.random() * 1.2, size: 20 + Math.random() * 26 })));
    });
    later(2900, () => {
      setSeq("fly");
      sfx.chirp();
      sfx.fanfare();
    });
    later(7100, () => {
      setSeq("talk");
      runLine(0);
    });
  }

  const dialog = [
    "مرحباً يا بطل! هل تعرف من أنا؟ أنا زقزوق صديق الأذكياء!",
    "واااو! لقد استطعت حل جميع المسائل واكتشاف الأرقام السرية!",
    `أحسنت يا بطل ${name.trim()}!`,
    "أنت طالب ذكي ومثابر، وأنا فخور بك جداً!",
    "تستحق اليوم هدية رائعة لأنك أثبت أن العقل الذكي والإصرار يصنعان المستحيل!",
    "هيا يا بطل، افتح هديتك واستمتع بمفاجأتك!",
  ];

  function runLine(i: number) {
    setLine(i);
    setTalking(true);
    if (i === 2) sfx.chirp();
    cancelSpeech.current = speakAr(dialog[i], () => {
      setTalking(false);
      if (i + 1 < dialog.length) later(250, () => runLine(i + 1));
      else {
        setGift(GIFTS[Math.floor(Math.random() * GIFTS.length)]);
        setSeq("gift");
      }
    });
  }

  function openGift() {
    if (!gift) return;
    sfx.fanfare();
    setGiftOpen(true);
    setStars(Array.from({ length: 22 }, () => ({ left: 4 + Math.random() * 92, delay: Math.random() * 1.4, size: 20 + Math.random() * 28 })));
    setTalking(true);
    cancelSpeech.current = speakAr(`هديتك هي: ${gift.title.replace(/[«»]/g, "")}. مبروك يا بطل!`, () => setTalking(false));
  }

  function finish() {
    stopSpeaking();
    onFinish({ score: Math.max(40, 100 - restarts * 15), maxScore: 100, durationSec: Math.round((Date.now() - startedAt) / 1000), speedBonus: bonus });
  }

  function toggleSound() {
    setSoundOn((s) => {
      setMuted(s);
      return !s;
    });
  }

  /* ===================== شاشة الاسم ===================== */
  if (phase === "name")
    return (
      <div className="mx-auto max-w-xl p-4 text-center sm:p-6">
        <div className="card overflow-hidden bg-gradient-to-b from-sky-100 to-amber-50 p-6">
          <Zaqzoq size={170} talking className="mx-auto" />
          <div className="mx-auto -mt-2 max-w-sm rounded-3xl bg-white px-5 py-3 text-lg font-extrabold leading-8 text-royal-900 shadow">
            أهلاً! أنا <span className="text-amber-600">زقزوق</span> 🐤<br />
            عندي صندوق كنز مغلق بستة أرقام سرية… هل تساعدني على فتحه؟
          </div>
          <label className="mt-5 block text-start font-bold text-royal-800">
            ما اسمك يا بطل؟
            <input
              className="input mt-2 w-full text-center text-xl"
              value={name}
              maxLength={20}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && begin()}
              placeholder="اكتب اسمك هنا"
            />
          </label>
          <ul className="mx-auto mt-4 max-w-sm space-y-1 text-start text-sm font-semibold leading-7 text-slate-600">
            <li>🔢 حلّ ٦ تحديات في الضرب والقسمة، وكل إجابة صحيحة تكشف رقماً سرياً.</li>
            <li>⚠️ إجابة واحدة خاطئة تغيّر كل الأرقام وتعيد اللعبة من البداية!</li>
            <li>🎁 اكشف الأرقام الستة وافتح الصندوق لتحصل على مفاجأة.</li>
          </ul>
          <button className="btn-emerald mt-5 px-10 py-3 text-lg disabled:opacity-50" disabled={!name.trim()} onClick={begin}>🗝️ ابدأ المغامرة</button>
        </div>
      </div>
    );

  const digits = code.map((d, i) => (i < revealed ? d : null));

  /* ===================== شاشة اللعب والخطأ ===================== */
  const play = (
    <div className="mx-auto max-w-2xl space-y-4 p-3 sm:p-6">
      <div className="flex items-center justify-between text-sm font-bold">
        <span className="chip bg-royal-50 text-royal-700">التحدي {Math.min(step + 1, 6)} / 6</span>
        {restarts > 0 && <span className="chip bg-rose-50 text-rose-700">محاولات جديدة: {restarts}</span>}
        <button onClick={toggleSound} className="rounded-full bg-slate-100 px-3 py-1" aria-label="الصوت">{soundOn ? "🔊" : "🔇"}</button>
      </div>

      <div className="card overflow-hidden bg-gradient-to-b from-indigo-900 to-purple-900 px-2 pb-6 pt-12">
        <TreasureBox digits={digits} scramble={scrambling} shake={scrambling} justRevealed={ok ? revealed - 1 : -1} />
      </div>

      {phase === "play" && p && (
        <div className="card p-5 text-center">
          <div className="text-sm font-bold text-slate-500">{p.kind === "mul" ? "✖️ تحدّي ضرب" : "➗ تحدّي قسمة"} — حلّه لتكشف الرقم السري رقم {step + 1}</div>
          <div className="mt-2 font-display text-3xl font-black text-royal-900" dir="ltr">{problemText(p)} = ؟</div>
          <Vertical p={p} />

          {!ok ? (
            <>
              <div className="mx-auto mt-4 grid h-16 w-48 place-items-center rounded-2xl border-4 border-amber-400 bg-amber-50 font-display text-4xl font-black text-royal-900" dir="ltr" aria-live="polite">
                {typed || <span className="text-amber-300">…</span>}
              </div>
              <div className="mx-auto mt-3 grid max-w-xs grid-cols-3 gap-2" dir="ltr">
                {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((d) => (
                  <button key={d} onClick={() => press(d)} className="h-14 rounded-2xl bg-royal-500 text-2xl font-black text-white shadow active:scale-95">{d}</button>
                ))}
                <button onClick={() => setTyped((t) => t.slice(0, -1))} className="h-14 rounded-2xl bg-slate-300 text-2xl font-black text-slate-700 shadow active:scale-95" aria-label="مسح">⌫</button>
                <button onClick={() => press("0")} className="h-14 rounded-2xl bg-royal-500 text-2xl font-black text-white shadow active:scale-95">0</button>
                <button onClick={submit} disabled={typed === ""} className="h-14 rounded-2xl bg-emerald-600 text-2xl font-black text-white shadow active:scale-95 disabled:opacity-40" aria-label="تأكيد">✔</button>
              </div>
              <p className="mt-3 text-xs font-semibold text-rose-600">انتبه! لا توجد فرصة ثانية — الخطأ يعيدك إلى البداية.</p>
            </>
          ) : (
            <div className="animate-pop mt-4 rounded-3xl bg-emerald-50 p-4 text-start ring-2 ring-emerald-200">
              <div className="text-center text-xl font-black text-emerald-700">🎉 صحيح! ظهر الرقم السري رقم {step + 1}</div>
              <Steps p={p} />
              <div className="mt-3 text-center">
                <button className="btn-primary px-8 py-3 text-lg" onClick={nextStep}>{step + 1 >= 6 ? "🔓 افتح الصندوق!" : "التحدي التالي ←"}</button>
              </div>
            </div>
          )}
        </div>
      )}

      {phase === "wrong" && p && (
        <div className="card animate-pop bg-rose-50 p-5 text-center ring-2 ring-rose-200">
          <div className="text-4xl">😮</div>
          <div className="mt-1 text-xl font-black text-rose-700">أوه! إجابتك ({typed}) غير صحيحة</div>
          <div className="mt-1 font-display text-2xl font-black text-royal-900" dir="ltr">{problemText(p)} = {p.answer}</div>
          <div className="text-start"><Steps p={p} /></div>
          <p className="mt-3 rounded-2xl bg-white p-3 text-sm font-bold leading-7 text-rose-700">🔀 تغيّرت جميع الأرقام السرية! ستبدأ من جديد بمسائل جديدة — أنت قادر، حاول مجدداً 💪</p>
          <button className="btn-emerald mt-4 px-8 py-3 text-lg" onClick={restart}>🔄 ابدأ من جديد</button>
        </div>
      )}
    </div>
  );

  /* ===================== مشهد الختام ===================== */
  const overlay =
    phase === "open" ? (
      <div
        className="fixed inset-0 z-[100] overflow-hidden"
        style={{ background: "radial-gradient(ellipse at 50% 70%, #5b2d90 0%, #2a1458 55%, #120a2e 100%)" }}
        dir="rtl"
      >
        {/* نجوم الخلفية */}
        <div className="absolute inset-0 opacity-60" style={{ backgroundImage: "radial-gradient(2px 2px at 20% 30%, #fff, transparent), radial-gradient(2px 2px at 70% 20%, #fff, transparent), radial-gradient(1.5px 1.5px at 40% 70%, #fff, transparent), radial-gradient(2px 2px at 85% 60%, #fff, transparent), radial-gradient(1.5px 1.5px at 10% 80%, #fff, transparent)" }} />

        {!hasArabicVoice() && seq !== "shake" && (
          <div className="absolute bottom-2 inset-x-3 z-40 mx-auto max-w-md rounded-full bg-black/50 px-4 py-1 text-center text-xs font-bold text-white">🔇 لا يتوفر صوت عربي على هذا الجهاز — اقرأ كلام زقزوق على الشاشة</div>
        )}

        {/* ترجمة كلام العصفور */}
        <div className="absolute inset-x-3 top-5 z-20 mx-auto max-w-2xl text-center">
          {seq === "talk" && line >= 0 && (
            <div key={line} className="animate-pop rounded-[2rem] bg-white px-6 py-4 text-xl font-black leading-9 text-royal-900 shadow-2xl ring-4 ring-amber-300 sm:text-2xl">
              🐤 {dialog[line]}
            </div>
          )}
          {seq === "gift" && !giftOpen && <div className="animate-pop rounded-[2rem] bg-white px-6 py-4 text-xl font-black text-royal-900 shadow-2xl ring-4 ring-amber-300">🐤 هيا يا بطل {name.trim()}، افتح هديتك!</div>}
        </div>

        {/* الصندوق */}
        <div className="absolute inset-x-0 bottom-[6%] z-10 flex justify-center">
          <div className="scale-[.8] sm:scale-100">
            <TreasureBox digits={code} open={seq !== "shake"} shake={seq === "shake"} />
          </div>
        </div>

        {/* نجوم متطايرة */}
        {(seq === "lid" || seq === "fly" || giftOpen) &&
          stars.map((s, k) => (
            <span key={k} className="zq-star z-10" style={{ left: `${s.left}%`, fontSize: s.size, animationDelay: `${s.delay}s` }}>
              {["⭐", "✨", "🌟", "💫"][k % 4]}
            </span>
          ))}

        {/* العصفور زقزوق */}
        {(seq === "fly" || seq === "talk" || seq === "gift") && (
          <div className="pointer-events-none absolute inset-x-0 bottom-[30%] z-20 flex justify-center">
            <div className="zq-flyout">
              <Zaqzoq size={190} flying={seq === "fly"} talking={talking} />
            </div>
          </div>
        )}

        {/* الهدية */}
        {seq === "gift" && gift && !giftOpen && (
          <div className="absolute inset-x-0 top-28 z-30 flex justify-center">
            <button onClick={openGift} className="animate-float rounded-[2rem] bg-gradient-to-br from-rose-500 to-amber-500 px-8 py-4 text-center text-white shadow-2xl ring-8 ring-white/40 transition active:scale-95">
              <div className="text-6xl">🎁</div>
              <div className="mt-1 font-display text-xl font-black">اضغط لتفتح هديتك!</div>
            </button>
          </div>
        )}
        {seq === "gift" && gift && giftOpen && (
          <div className="absolute inset-0 z-30 grid place-items-center bg-black/35 p-4">
            <div className="animate-pop w-full max-w-sm rounded-[2rem] bg-white p-6 text-center shadow-2xl ring-8 ring-amber-300">
              <div className="text-7xl">{gift.icon}</div>
              <div className="mt-2 font-display text-lg font-bold text-amber-600">مبروك يا بطل</div>
              <div className="font-display text-3xl font-black text-royal-900">{name.trim()}</div>
              <div className="mt-3 rounded-2xl bg-amber-50 p-3 text-lg font-extrabold leading-8 text-amber-900">{gift.title}</div>
              <p className="mt-2 text-sm font-semibold text-slate-500">{gift.note}</p>
              <p className="mt-1 text-xs text-slate-400">{new Date().toLocaleDateString("ar")}{gift.coupon ? " • صالحة بموافقة المعلّم" : ""}</p>
              <button className="btn-primary mt-4 px-8 py-3 text-lg" onClick={finish}>إنهاء 🏁</button>
            </div>
          </div>
        )}
      </div>
    ) : null;

  return (
    <>
      {play}
      {overlay && typeof document !== "undefined" ? createPortal(overlay, document.body) : null}
    </>
  );
}

/* ===== عرض المسألة بالشكل العمودي ===== */
function Vertical({ p }: { p: Problem }) {
  if (p.kind === "mul")
    return (
      <div className="mx-auto mt-3 inline-block rounded-2xl bg-sky-50 px-8 py-3 font-display text-5xl font-black tabular-nums text-royal-900" dir="ltr">
        <div className="text-right">{p.a}</div>
        <div className="flex items-center justify-between gap-6 border-b-4 border-royal-900"><span className="text-3xl text-rose-600">×</span><span>{p.b}</span></div>
        <div className="text-right text-amber-400">؟؟</div>
      </div>
    );
  return (
    <div className="mx-auto mt-3 flex w-fit items-start rounded-2xl bg-sky-50 px-8 py-3 font-display text-5xl font-black tabular-nums text-royal-900" dir="ltr">
      <span className="pe-3 pt-1">{p.b}</span>
      <span className="rounded-tl-3xl border-s-4 border-t-4 border-royal-900 px-4 pt-1">{p.a}</span>
    </div>
  );
}

/* ===== شرح خطوات الحل ===== */
function Steps({ p }: { p: Problem }) {
  return (
    <ol className="mt-3 space-y-1.5 rounded-2xl bg-white p-3 text-sm font-bold leading-7 text-slate-700">
      <li className="font-display text-base font-black text-royal-800">📝 كيف نحلّها؟</li>
      {solutionSteps(p).map((s, i) => (
        <li key={i} className="flex items-center gap-2">
          <span className={cn("grid h-6 w-6 shrink-0 place-items-center rounded-full bg-royal-100 text-xs text-royal-700")}>{i + 1}</span>
          <span className="flex-1">{s.label}</span>
          <bdi dir="ltr" className="rounded-lg bg-sky-50 px-2 py-0.5 font-display text-base font-black text-royal-900">{s.eq}</bdi>
        </li>
      ))}
    </ol>
  );
}
