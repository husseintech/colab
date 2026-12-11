"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { upload } from "@vercel/blob/client";
import WordPic from "@/games/at-the-market/WordPic";
import { ROOM_KINDS, ROOM_SUBJECTS, TEAM_NAMES, type Phase } from "@/lib/rooms";
import { DOMAINS, SECTIONS, SECTION_MAP, type SectionKey } from "@/lib/site";
import { cn } from "@/lib/utils";

type LB = { rank: number; name: string; team: number; points: number; correct: number; avgSec: number | null };
type State = {
  room: { code: string; title: string; kind: keyof typeof ROOM_KINDS; subject: string; grade: string; startAt: number; secondsPerQ: number; count: number };
  phase: Phase;
  index: number;
  msLeft: number;
  question: { q: string; options: string[]; subject: string; img?: string } | null;
  correctIndex: number | null;
  answeredNow: number;
  playersCount: number;
  players?: { name: string; team: number }[];
  leaderboard: LB[];
  teams: { team: number; players: number; points: number }[];
  coop: { ratio: number; goal: number };
};

const OPT = ["bg-royal-600", "bg-emerald-600", "bg-gold-500", "bg-rose-600"];
const SHAPE = ["▲", "◆", "●", "■"];
type Rec = "idle" | "recording" | "uploading" | "saving" | "done" | "error";

function fmt(ms: number) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(s / 60);
  return m > 0 ? `${m}:${String(s % 60).padStart(2, "0")}` : String(s);
}
const ymd = (ms: number) => {
  const d = new Date(ms);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};

/** نص وصف النشاط ومؤشراته يُبنيان تلقائياً من نتائج الغرفة */
function buildText(st: State, notes: string, titleTxt: string) {
  const r = st.room;
  const subject = ROOM_SUBJECTS[r.subject as keyof typeof ROOM_SUBJECTS] ?? r.subject;
  const top = st.leaderboard.slice(0, 3).map((p) => p.name).join("، ");
  const acc = Math.round(st.coop.ratio * 100);
  const description = [
    notes.trim(),
    `نفّذت المدرسة نشاط «${titleTxt}» عبر منصة مبادرة قيمة التعاون، وهو تحدٍّ جماعي إلكتروني (${ROOM_KINDS[r.kind].label}) في مادة ${subject}${r.grade ? ` للصف ${r.grade}` : ""}، شارك فيه ${st.playersCount} طالباً وطالبة، وتضمّن ${r.count} سؤالاً بزمن ${r.secondsPerQ} ثانية لكل سؤال. وقد وُثّق النشاط بالفيديو من الموقع مباشرة.`,
    top ? `تصدّر المتسابقين: ${top}.` : "",
    r.kind === "coop" ? (st.coop.ratio >= st.coop.goal ? "حقق الصف هدفه الجماعي في تحدي التعاون." : "اقترب الصف من هدفه الجماعي في تحدي التعاون.") : "",
  ]
    .filter(Boolean)
    .join("\n\n");
  const indicators = [
    `عدد المشاركين: ${st.playersCount} طالباً`,
    `عدد الأسئلة: ${r.count} سؤالاً`,
    `نسبة الإجابات الصحيحة للصف: ${acc}٪`,
    "تفاعل الطلبة بروح الفريق والتنافس الشريف",
  ].join("\n");
  return { description, indicators };
}

export default function RoomScreen({ code, docDefault }: { code: string; docDefault: boolean }) {
  const [st, setSt] = useState<State | null>(null);
  const [err, setErr] = useState("");
  const [, tick] = useState(0);
  const fetchedAt = useRef(0);
  const stRef = useRef<State | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  /* ---- نموذج التوثيق ---- */
  const [doc, setDoc] = useState(docDefault);
  const [open, setOpen] = useState(docDefault);
  const [titleTxt, setTitleTxt] = useState("");
  const [section, setSection] = useState<SectionKey>("group-challenges");
  const [notes, setNotes] = useState("");
  const [published, setPublished] = useState(true);
  const [rec, setRec] = useState<Rec>("idle");
  const [msg, setMsg] = useState("");
  const [progress, setProgress] = useState(0);
  const [savedId, setSavedId] = useState<number | null>(null);
  const recorder = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);
  const form = useRef({ titleTxt, section, notes, published });
  useEffect(() => {
    form.current = { titleTxt, section, notes, published };
  }, [titleTxt, section, notes, published]);

  const load = useCallback(async () => {
    try {
      const r = await fetch(`/api/rooms/${code}/state`, { cache: "no-store" });
      const j = await r.json();
      if (!r.ok) {
        setErr(r.status === 401 ? "انتهت جلسة الإدارة — سجّل الدخول من لوحة الإدارة ثم أعد فتح الصفحة" : j.error);
        return;
      }
      fetchedAt.current = Date.now();
      setErr("");
      setSt(j);
      stRef.current = j;
      setTitleTxt((t) => t || `تحدي جماعي إلكتروني: ${j.room.title}`);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(load, j.phase === "finished" ? 4000 : Math.min(1500, Math.max(250, j.msLeft + 150)));
    } catch {
      timer.current = setTimeout(load, 2500);
    }
  }, [code]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
    const t = setInterval(() => tick((n) => n + 1), 250);
    return () => {
      clearInterval(t);
      if (timer.current) clearTimeout(timer.current);
    };
  }, [load]);

  /* ---- حفظ النشاط في سجل الإنجاز ---- */
  const saveActivity = useCallback(async (videoUrls: string[]) => {
    const s = stRef.current;
    if (!s) return;
    setRec("saving");
    const f = form.current;
    const { description, indicators } = buildText(s, f.notes, f.titleTxt);
    const r = await fetch("/api/admin/activities", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: f.titleTxt,
        section: f.section,
        domain: SECTION_MAP[f.section].domain,
        activityDate: ymd(s.room.startAt),
        participantsCount: s.playersCount,
        description,
        indicators,
        imageUrls: [],
        videoUrls,
        published: f.published,
      }),
    });
    const j = await r.json();
    if (!r.ok) {
      setRec("error");
      setMsg(`تعذّر حفظ النشاط: ${j.error ?? "خطأ"}`);
      return;
    }
    setSavedId(j.id);
    setRec("done");
    setMsg(videoUrls.length ? "✓ تم رفع الفيديو وحفظ النشاط كاملاً في سجل الإنجاز." : "✓ تم حفظ النشاط (بدون فيديو) في سجل الإنجاز.");
  }, []);

  const finalize = useCallback(async () => {
    setRec("uploading");
    setProgress(0);
    try {
      const blob = new Blob(chunks.current, { type: "video/webm" });
      if (blob.size < 10_000) throw new Error("لم يُسجَّل أي محتوى");
      const file = new File([blob], `room-${code}.webm`, { type: "video/webm" });
      const up = await upload(`videos/room-${code}.webm`, file, {
        access: "public",
        handleUploadUrl: "/api/admin/upload",
        contentType: "video/webm",
        multipart: file.size > 20 * 1024 * 1024,
        onUploadProgress: ({ percentage }) => setProgress(Math.round(percentage)),
      });
      await saveActivity([up.url]);
    } catch (e) {
      setRec("error");
      setMsg(`تعذّر رفع الفيديو: ${(e as Error).message}. يمكنك حفظ النشاط بدون فيديو ثم رفع الفيديو يدوياً من «الأنشطة الموثقة».`);
    }
  }, [code, saveActivity]);

  async function startRec() {
    setMsg("");
    try {
      if (!navigator.mediaDevices?.getDisplayMedia || typeof MediaRecorder === "undefined") throw new Error("المتصفح لا يدعم تسجيل الشاشة — استخدم كروم أو إيدج على الحاسوب");
      // اختر «علامة التبويب هذه» عند ظهور نافذة المشاركة
      const opts = { video: { frameRate: 15 }, audio: false, preferCurrentTab: true, selfBrowserSurface: "include" } as unknown as DisplayMediaStreamOptions;
      const stream = await navigator.mediaDevices.getDisplayMedia(opts);
      const mime = ["video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"].find((m) => MediaRecorder.isTypeSupported(m));
      const mr = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 1_800_000 });
      chunks.current = [];
      mr.ondataavailable = (e) => e.data.size && chunks.current.push(e.data);
      mr.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        void finalize();
      };
      stream.getVideoTracks()[0]?.addEventListener("ended", () => mr.state !== "inactive" && mr.stop());
      mr.start(2000);
      recorder.current = mr;
      setOpen(false);
      setRec("recording");
    } catch (e) {
      setRec("error");
      setMsg((e as Error).message || "تعذّر بدء التسجيل");
    }
  }

  function stopRec() {
    if (recorder.current && recorder.current.state !== "inactive") recorder.current.stop();
  }

  // إيقاف التسجيل تلقائياً بعد انتهاء اللعبة بثوانٍ (لالتقاط لوحة الفائزين)
  const finished = st?.phase === "finished";
  useEffect(() => {
    if (rec !== "recording" || !finished) return;
    const t = setTimeout(stopRec, 9000);
    return () => clearTimeout(t);
  }, [rec, finished]);

  /* ---- عرض الغرفة ---- */
  if (err) return <div className="grid min-h-screen place-items-center bg-royal-950 p-8 text-center text-xl font-bold text-white">{err}</div>;
  if (!st) return <div className="grid min-h-screen place-items-center bg-royal-950 text-white">جارٍ التحميل...</div>;

  const left = Math.max(0, st.msLeft - (Date.now() - fetchedAt.current));
  const { room } = st;
  const kind = ROOM_KINDS[room.kind];
  const q = st.question;
  const reveal = st.phase === "reveal";
  const english = q?.subject === "english";

  const panel = (
    <div className="mx-auto max-w-3xl rounded-3xl bg-white p-5 text-slate-800 shadow-2xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="font-display text-xl font-black text-royal-900">🎬 توثيق النشاط بالفيديو</div>
        <label className="flex items-center gap-2 text-sm font-bold">
          <input type="checkbox" checked={doc} onChange={(e) => setDoc(e.target.checked)} /> تفعيل التوثيق
        </label>
      </div>
      {doc && (
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <div className="md:col-span-2">
            <label className="label">عنوان النشاط</label>
            <input className="input" value={titleTxt} onChange={(e) => setTitleTxt(e.target.value)} />
          </div>
          <div>
            <label className="label">القسم في سجل الإنجاز</label>
            <select className="input" value={section} onChange={(e) => setSection(e.target.value as SectionKey)}>
              {SECTIONS.map((s) => <option key={s.key} value={s.key}>{s.num}. {s.title}</option>)}
            </select>
            <p className="mt-1 text-xs text-slate-500">المجال: {DOMAINS[SECTION_MAP[section].domain].title}</p>
          </div>
          <div className="flex items-end">
            <label className="flex items-center gap-2 text-sm font-bold"><input type="checkbox" checked={published} onChange={(e) => setPublished(e.target.checked)} /> نشر النشاط للعامة</label>
          </div>
          <div className="md:col-span-2">
            <label className="label">ملاحظات المعلم (اختياري — تُضاف إلى بداية الوصف)</label>
            <textarea className="input" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="مثال: نُفّذ النشاط في حصة الرياضيات بإشراف المعلم..." />
          </div>
          <p className="rounded-xl bg-sky-50 p-3 text-xs leading-6 text-sky-900 md:col-span-2">
            عند الضغط على «بدء التسجيل» اختر في نافذة المتصفح <b>«علامة التبويب هذه»</b>. سيُسجَّل ما يظهر على الشاشة حتى نهاية اللعبة، ثم يُرفع الفيديو تلقائياً ويُنشأ نشاط كامل (عنوان، وصف، مؤشرات، عدد المشاركين، التاريخ، الفيديو) في «الأنشطة الموثقة». يعمل التسجيل من متصفح كروم/إيدج على الحاسوب.
          </p>
        </div>
      )}
      <div className="mt-4 flex flex-wrap gap-3">
        {doc && rec !== "recording" && rec !== "uploading" && rec !== "saving" && rec !== "done" && (
          <button className="btn-primary" onClick={startRec} disabled={!titleTxt.trim()}>⏺ بدء التسجيل</button>
        )}
        {doc && finished && rec !== "done" && rec !== "saving" && rec !== "uploading" && (
          <button className="btn-gold" onClick={() => saveActivity([])}>حفظ النشاط بدون فيديو</button>
        )}
        <button className="btn-ghost" onClick={() => setOpen(false)}>إخفاء</button>
      </div>
      {msg && <p className={cn("mt-3 rounded-xl p-3 text-sm font-bold", rec === "error" ? "bg-rose-50 text-rose-700" : "bg-emerald-50 text-emerald-700")}>{msg}</p>}
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-royal-950 via-royal-900 to-emerald-900 p-4 text-white md:p-8">
      {/* الشريط العلوي */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="font-display text-3xl font-black md:text-4xl">{kind.icon} {room.title}</div>
          <div className="mt-1 text-lg text-royal-100">{kind.label} • {ROOM_SUBJECTS[room.subject as keyof typeof ROOM_SUBJECTS]} • {room.count} سؤالاً</div>
        </div>
        <div className="rounded-3xl bg-white/10 px-6 py-3 text-center">
          <div className="text-sm text-royal-100">رمز الدخول</div>
          <div className="font-mono text-5xl font-black tracking-widest" dir="ltr">{room.code}</div>
        </div>
      </div>

      {open && <div className="mb-6">{panel}</div>}

      {st.phase === "waiting" && (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="rounded-[2rem] bg-white/10 p-10 text-center lg:col-span-2">
            <div className="text-2xl font-bold">تبدأ اللعبة بعد</div>
            <div className="my-4 font-display text-[9rem] font-black leading-none tabular-nums">{fmt(left)}</div>
            <div className="text-xl">ادخلوا الآن من صفحة «غرف التحدي» وأدخلوا الرمز</div>
            <div className="mt-6 flex flex-wrap justify-center gap-2">
              {(st.players ?? []).map((p, i) => <span key={i} className="rounded-full bg-white/15 px-4 py-1.5 text-lg">{p.name}</span>)}
            </div>
          </div>
          <div className="rounded-[2rem] bg-white/10 p-8 text-center">
            <div className="text-lg text-royal-100">المنضمّون</div>
            <div className="font-display text-8xl font-black">{st.playersCount}</div>
          </div>
        </div>
      )}

      {(st.phase === "question" || reveal) && q && (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-5 lg:col-span-2">
            <div className="rounded-[2rem] bg-white p-7 text-royal-950">
              <div className="mb-3 flex items-center justify-between text-xl font-bold text-slate-500">
                <span>السؤال {st.index + 1} / {room.count}</span>
                <span className={cn("rounded-full px-6 py-1 text-3xl font-black tabular-nums", reveal ? "bg-slate-100 text-slate-500" : left < 5000 ? "bg-rose-100 text-rose-700" : "bg-emerald-100 text-emerald-700")}>{reveal ? "⏭" : "⏱"} {fmt(left)}</span>
              </div>
              {q.img && <div className="mb-2 text-center"><WordPic id={q.img} size={150} /></div>}
              <h2 className={cn("font-display text-4xl font-black leading-[3.2rem] md:text-5xl md:leading-[4rem]", q.img && "text-center")} dir={english ? "ltr" : undefined}>{q.q}</h2>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              {q.options.map((o, i) => (
                <div key={i} className={cn("flex items-center gap-4 rounded-3xl p-6 text-3xl font-black text-white", reveal ? (st.correctIndex === i ? "bg-emerald-600 ring-8 ring-emerald-300" : "bg-slate-500/60") : OPT[i])} dir={english ? "ltr" : undefined}>
                  <span className="text-4xl opacity-80">{SHAPE[i]}</span>
                  <span className="flex-1">{o}</span>
                  {reveal && st.correctIndex === i && <span className="text-4xl">✓</span>}
                </div>
              ))}
            </div>
            <div className="text-center text-2xl font-bold text-royal-100">أجاب {st.answeredNow} من {st.playersCount}</div>
          </div>
          <Side st={st} />
        </div>
      )}

      {st.phase === "finished" && (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="rounded-[2rem] bg-gradient-to-br from-gold-500 to-gold-700 p-8 text-center lg:col-span-2">
            <div className="text-7xl">🎉</div>
            <div className="font-display text-5xl font-black">انتهت اللعبة!</div>
            {room.kind === "coop" && <p className="mt-3 text-2xl font-bold">{st.coop.ratio >= st.coop.goal ? "🌟 حقق الصف هدفه الجماعي" : "اقتربتم من الهدف — وبالتعاون ستتجاوزونه"}</p>}
            {room.kind === "teams" && <p className="mt-3 text-2xl font-bold">{st.teams[0].points === st.teams[1].points ? "تعادل الفريقان 🤝" : `الفائز: ${TEAM_NAMES[st.teams[0].points > st.teams[1].points ? 0 : 1]}`}</p>}
            <div className="mt-8 grid items-end gap-4 sm:grid-cols-3">
              {[1, 0, 2].map((i) => {
                const p = st.leaderboard[i];
                if (!p) return <div key={i} />;
                return (
                  <div key={i} className={cn("rounded-3xl bg-white/90 p-5 text-royal-950", i === 0 && "sm:pb-14")}>
                    <div className="text-6xl">{["🥇", "🥈", "🥉"][i]}</div>
                    <div className="mt-2 font-display text-2xl font-black">{p.name}</div>
                    <div className="text-xl font-black text-royal-700">{p.points} نقطة</div>
                  </div>
                );
              })}
            </div>
          </div>
          <Side st={st} />
        </div>
      )}

      {/* شريط التسجيل */}
      <div className="fixed bottom-4 left-4 z-50 flex flex-col items-start gap-2">
        {!open && rec === "idle" && (
          <button className="rounded-full bg-white/90 px-5 py-2 text-sm font-bold text-royal-900 shadow-lg" onClick={() => setOpen(true)}>🎬 توثيق النشاط</button>
        )}
        {rec === "recording" && (
          <button onClick={stopRec} className="flex items-center gap-2 rounded-full bg-rose-600 px-5 py-2 text-sm font-bold shadow-lg">
            <span className="h-3 w-3 animate-pulse rounded-full bg-white" /> جارٍ التسجيل — إيقاف وحفظ
          </button>
        )}
        {rec === "uploading" && <div className="rounded-full bg-amber-500 px-5 py-2 text-sm font-bold text-white shadow-lg">⬆ جارٍ رفع الفيديو {progress}٪ — لا تغلق الصفحة</div>}
        {rec === "saving" && <div className="rounded-full bg-amber-500 px-5 py-2 text-sm font-bold text-white shadow-lg">جارٍ حفظ النشاط...</div>}
        {rec === "done" && (
          <div className="rounded-2xl bg-emerald-600 px-5 py-3 text-sm font-bold shadow-lg">
            {msg}{" "}
            <a className="underline" href={savedId ? `/admin/r/activities` : "/admin/r/activities"} target="_blank">فتح الأنشطة الموثقة ←</a>
          </div>
        )}
        {rec === "error" && !open && (
          <div className="max-w-sm rounded-2xl bg-rose-700 px-5 py-3 text-sm font-bold shadow-lg">
            {msg}
            {finished && (
              <button className="mt-2 block rounded-full bg-white px-4 py-1 text-rose-700" onClick={() => saveActivity([])}>حفظ النشاط بدون فيديو</button>
            )}
          </div>
        )}
        {finished && rec === "idle" && doc && (
          <button className="rounded-full bg-white/90 px-5 py-2 text-sm font-bold text-royal-900 shadow-lg" onClick={() => saveActivity([])}>حفظ النشاط بدون فيديو</button>
        )}
      </div>
    </div>
  );
}

function Side({ st }: { st: State }) {
  return (
    <div className="space-y-4">
      {st.room.kind === "teams" && (
        <div className="rounded-3xl bg-white/10 p-5">
          <div className="mb-3 text-xl font-black">نتيجة الفرق</div>
          {st.teams.map((t) => {
            const max = Math.max(1, ...st.teams.map((x) => x.points));
            return (
              <div key={t.team} className="mb-3">
                <div className="flex justify-between text-lg font-bold"><span>{TEAM_NAMES[t.team]} ({t.players})</span><span>{t.points}</span></div>
                <div className="mt-1 h-4 overflow-hidden rounded-full bg-white/15"><div className={cn("h-full rounded-full", t.team === 0 ? "bg-royal-400" : "bg-gold-400")} style={{ width: `${(t.points / max) * 100}%` }} /></div>
              </div>
            );
          })}
        </div>
      )}
      {st.room.kind === "coop" && (
        <div className="rounded-3xl bg-white/10 p-5">
          <div className="mb-3 text-xl font-black">🤝 هدفنا الجماعي</div>
          <div className="relative h-6 overflow-hidden rounded-full bg-white/15">
            <div className={cn("h-full rounded-full", st.coop.ratio >= st.coop.goal ? "bg-emerald-400" : "bg-royal-400")} style={{ width: `${Math.min(100, st.coop.ratio * 100)}%` }} />
            <div className="absolute inset-y-0 w-1 bg-gold-400" style={{ right: `${100 - st.coop.goal * 100}%` }} />
          </div>
          <p className="mt-2 text-sm">الدقة {Math.round(st.coop.ratio * 100)}٪ — الهدف {Math.round(st.coop.goal * 100)}٪</p>
        </div>
      )}
      <div className="rounded-3xl bg-white/10 p-5">
        <div className="mb-3 text-xl font-black">🏆 المتصدرون</div>
        <ol className="space-y-2">
          {st.leaderboard.slice(0, 7).map((p) => (
            <li key={p.rank} className="flex items-center gap-3 rounded-xl bg-white/10 px-4 py-2 text-lg">
              <span className="w-8 text-center font-black">{p.rank <= 3 ? ["🥇", "🥈", "🥉"][p.rank - 1] : p.rank}</span>
              <span className="flex-1 truncate">{p.name}</span>
              <span className="font-black">{p.points}</span>
            </li>
          ))}
          {!st.leaderboard.length && <li className="text-royal-200">لم ينضم أحد بعد.</li>}
        </ol>
      </div>
    </div>
  );
}
