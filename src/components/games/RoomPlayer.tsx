"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ROOM_KINDS, ROOM_SUBJECTS, TEAM_NAMES, type Phase } from "@/lib/rooms";
import { cn } from "@/lib/utils";
import WordPic from "@/games/at-the-market/WordPic";

type LB = { rank: number; name: string; team: number; points: number; correct: number; avgSec: number | null; me: boolean };
type State = {
  now: number;
  room: { code: string; title: string; kind: keyof typeof ROOM_KINDS; subject: string; grade: string; startAt: number; secondsPerQ: number; count: number };
  joined: boolean;
  myTeam: number;
  phase: Phase;
  index: number;
  msLeft: number;
  question: { q: string; options: string[]; subject: string; img?: string } | null;
  correctIndex: number | null;
  myChoice: number | null;
  answeredNow: number;
  me: { points: number; correct: number; rank: number } | null;
  playersCount: number;
  players?: { name: string; team: number }[];
  leaderboard: LB[];
  teams: { team: number; players: number; points: number }[];
  coop: { ratio: number; goal: number };
};

const OPT_STYLE = [
  "bg-royal-600 hover:bg-royal-700",
  "bg-emerald-600 hover:bg-emerald-700",
  "bg-gold-500 hover:bg-gold-600",
  "bg-rose-600 hover:bg-rose-700",
];
const OPT_SHAPE = ["▲", "◆", "●", "■"];

function fmt(ms: number) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(s / 60);
  return m > 0 ? `${m}:${String(s % 60).padStart(2, "0")}` : String(s);
}

export default function RoomPlayer({ code }: { code: string }) {
  const [st, setSt] = useState<State | null>(null);
  const [err, setErr] = useState("");
  const [, tick] = useState(0);
  const fetchedAt = useRef(0);
  const [picked, setPicked] = useState<{ idx: number; choice: number } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const load = useCallback(async () => {
    try {
      const r = await fetch(`/api/rooms/${code}/state`, { cache: "no-store" });
      const j = await r.json();
      if (!r.ok) {
        setErr(r.status === 401 ? "login" : j.error);
        return;
      }
      fetchedAt.current = Date.now();
      setErr("");
      setSt(j);
      // أعد الجلب عند حدود الأطوار (بداية/نهاية السؤال)
      if (timer.current) clearTimeout(timer.current);
      if (j.phase !== "finished") timer.current = setTimeout(load, Math.min(2000, Math.max(250, j.msLeft + 150)));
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

  async function join() {
    const r = await fetch(`/api/rooms/${code}/join`, { method: "POST" });
    if (!r.ok) return setErr((await r.json()).error);
    load();
  }

  async function answer(choice: number) {
    if (!st || picked?.idx === st.index || st.myChoice !== null) return;
    setPicked({ idx: st.index, choice });
    const r = await fetch(`/api/rooms/${code}/answer`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ qIndex: st.index, choice }),
    });
    if (!r.ok) setErr((await r.json()).error);
    else load();
  }

  if (err === "login")
    return (
      <div className="card mx-auto max-w-md p-8 text-center">
        <div className="text-5xl">🔐</div>
        <p className="mt-3 font-bold">سجّل دخول الطالب للمشاركة في الغرفة</p>
        <Link href="/games/login" className="btn-primary mt-4">تسجيل الدخول</Link>
      </div>
    );
  if (!st)
    return err ? <div className="card mx-auto max-w-md p-8 text-center font-bold text-rose-700">{err}</div> : <div className="p-16 text-center text-slate-400">جارٍ التحميل...</div>;

  const elapsed = Date.now() - fetchedAt.current;
  const left = Math.max(0, st.msLeft - elapsed);
  const { room } = st;
  const kind = ROOM_KINDS[room.kind];
  const myChoice = st.myChoice ?? (picked?.idx === st.index ? picked.choice : null);

  /* ---- شريط معلومات الغرفة ---- */
  const header = (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
      <div>
        <div className="font-display text-2xl font-black text-royal-900">{kind.icon} {room.title}</div>
        <div className="text-sm text-slate-500">
          {kind.label} • {ROOM_SUBJECTS[room.subject as keyof typeof ROOM_SUBJECTS]} • {room.count} سؤالاً • رمز الغرفة <b dir="ltr">{room.code}</b>
        </div>
      </div>
      {st.me && (
        <div className="flex gap-2 text-center">
          <div className="rounded-xl bg-gold-50 px-4 py-2"><div className="text-xs text-gold-700">نقاطي</div><div className="text-xl font-black text-gold-700">{st.me.points}</div></div>
          <div className="rounded-xl bg-royal-50 px-4 py-2"><div className="text-xs text-royal-700">ترتيبي</div><div className="text-xl font-black text-royal-700">{st.me.rank || "—"}</div></div>
        </div>
      )}
    </div>
  );

  /* ---- لوحة الصدارة + أهداف الفرق ---- */
  const side = (
    <div className="space-y-4">
      {room.kind === "teams" && (
        <div className="card space-y-3 p-4">
          <h3 className="font-display font-extrabold text-royal-900">نتيجة الفرق</h3>
          {st.teams.map((t) => {
            const max = Math.max(1, ...st.teams.map((x) => x.points));
            return (
              <div key={t.team}>
                <div className="flex justify-between text-sm font-bold"><span>{TEAM_NAMES[t.team]} ({t.players})</span><span>{t.points}</span></div>
                <div className="mt-1 h-3 overflow-hidden rounded-full bg-slate-100"><div className={cn("h-full rounded-full transition-all", t.team === 0 ? "bg-royal-600" : "bg-gold-500")} style={{ width: `${(t.points / max) * 100}%` }} /></div>
              </div>
            );
          })}
        </div>
      )}
      {room.kind === "coop" && (
        <div className="card p-4">
          <h3 className="font-display font-extrabold text-royal-900">🤝 هدفنا الجماعي</h3>
          <div className="relative mt-3 h-5 overflow-hidden rounded-full bg-slate-100">
            <div className={cn("h-full rounded-full transition-all", st.coop.ratio >= st.coop.goal ? "bg-emerald-500" : "bg-royal-500")} style={{ width: `${Math.min(100, st.coop.ratio * 100)}%` }} />
            <div className="absolute inset-y-0 w-0.5 bg-gold-500" style={{ right: `${100 - st.coop.goal * 100}%` }} />
          </div>
          <p className="mt-2 text-xs text-slate-500">دقة الصف الجماعية {Math.round(st.coop.ratio * 100)}% — الهدف {Math.round(st.coop.goal * 100)}%</p>
        </div>
      )}
      <div className="card p-4">
        <h3 className="font-display font-extrabold text-royal-900">🏆 المتصدرون</h3>
        <ol className="mt-3 space-y-1.5">
          {st.leaderboard.slice(0, 7).map((p) => (
            <li key={p.rank} className={cn("flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm", p.me ? "bg-gold-100 font-black" : "bg-slate-50")}>
              <span className="w-6 text-center font-black">{p.rank <= 3 ? ["🥇", "🥈", "🥉"][p.rank - 1] : p.rank}</span>
              <span className="flex-1 truncate">{p.name}</span>
              {room.kind === "teams" && <span className="text-xs">{p.team === 0 ? "🦅" : "🐆"}</span>}
              <span className="font-black text-royal-700">{p.points}</span>
            </li>
          ))}
          {!st.leaderboard.length && <li className="text-sm text-slate-400">لم ينضم أحد بعد.</li>}
        </ol>
      </div>
    </div>
  );

  /* ---- لم ينضم بعد ---- */
  if (!st.joined && st.phase !== "finished")
    return (
      <div className="mx-auto max-w-xl">
        {header}
        <div className="card p-8 text-center">
          <div className="text-6xl">{kind.icon}</div>
          <p className="mt-3 text-slate-600">{kind.desc}</p>
          <p className="mt-3 font-bold text-royal-800">{st.phase === "waiting" ? `تبدأ بعد ${fmt(left)} • الداخلون: ${st.playersCount}` : "اللعبة جارية الآن — يمكنك الانضمام فوراً!"}</p>
          {err && err !== "login" && <p className="mt-3 rounded-xl bg-rose-50 p-3 text-sm font-semibold text-rose-700">{err}</p>}
          <button className="btn-primary mt-5 text-lg" onClick={join}>✋ انضم إلى الغرفة</button>
        </div>
      </div>
    );

  /* ---- الانتظار ---- */
  if (st.phase === "waiting")
    return (
      <div>
        {header}
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="card bg-gradient-to-br from-royal-700 to-emerald-700 p-10 text-center text-white lg:col-span-2">
            <div className="text-lg font-bold opacity-90">تبدأ اللعبة بعد</div>
            <div className="my-4 font-display text-8xl font-black tabular-nums">{fmt(left)}</div>
            <div className="text-sm opacity-90">
              {new Date(room.startAt).toLocaleTimeString("ar", { hour: "2-digit", minute: "2-digit" })} • تجهّز! الأسرع والأدق يتصدّر
            </div>
            {room.kind === "teams" && <div className="mt-4 inline-block rounded-full bg-white/20 px-5 py-2 font-black">أنت في {TEAM_NAMES[st.myTeam]}</div>}
            <div className="mt-6 flex flex-wrap justify-center gap-2">
              {(st.players ?? []).map((p, i) => (
                <span key={i} className="rounded-full bg-white/15 px-3 py-1 text-sm">{p.name}</span>
              ))}
            </div>
          </div>
          {side}
        </div>
      </div>
    );

  /* ---- النهاية ---- */
  if (st.phase === "finished") {
    const top = st.leaderboard.slice(0, 3);
    const winnerTeam = st.teams[0].points === st.teams[1].points ? -1 : st.teams[0].points > st.teams[1].points ? 0 : 1;
    return (
      <div>
        {header}
        <div className="card overflow-hidden">
          <div className="bg-gradient-to-br from-gold-500 to-gold-700 p-8 text-center text-white">
            <div className="text-6xl">🎉</div>
            <h2 className="mt-2 font-display text-3xl font-black">انتهت اللعبة!</h2>
            {room.kind === "teams" && <p className="mt-2 text-xl font-bold">{winnerTeam === -1 ? "تعادل الفريقان 🤝" : `الفائز: ${TEAM_NAMES[winnerTeam]}`}</p>}
            {room.kind === "coop" && (
              <p className="mt-2 text-xl font-bold">{st.coop.ratio >= st.coop.goal ? "🌟 حقق الصف هدفه الجماعي — عمل رائع!" : "اقتربتم من الهدف، وبالتعاون ستتجاوزونه المرة القادمة 💪"}</p>
            )}
            {st.me && <p className="mt-2">نقاطك {st.me.points} • إجاباتك الصحيحة {st.me.correct}/{room.count} • ترتيبك {st.me.rank}</p>}
          </div>
          <div className="grid items-end gap-4 p-8 sm:grid-cols-3">
            {[1, 0, 2].map((i) => {
              const p = top[i];
              if (!p) return <div key={i} />;
              return (
                <div key={i} className={cn("rounded-2xl p-5 text-center", i === 0 ? "bg-gold-100 sm:pb-12" : "bg-slate-100")}>
                  <div className="text-5xl">{["🥇", "🥈", "🥉"][i]}</div>
                  <div className="mt-2 font-display text-lg font-black">{p.name}</div>
                  <div className="font-black text-royal-700">{p.points} نقطة</div>
                  <div className="text-xs text-slate-500">{p.correct} صحيحة{p.avgSec ? ` • متوسط ${p.avgSec} ث` : ""}</div>
                </div>
              );
            })}
          </div>
          <div className="border-t border-slate-100 p-6 text-center">
            <Link href="/games/rooms" className="btn-primary">العودة إلى الغرف</Link>
          </div>
        </div>
        <div className="mt-6 max-w-md">{side}</div>
      </div>
    );
  }

  /* ---- السؤال / الكشف ---- */
  const q = st.question!;
  const total = room.secondsPerQ * 1000;
  const reveal = st.phase === "reveal";
  return (
    <div>
      {header}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <div className="card p-6">
            <div className="mb-3 flex items-center justify-between text-sm font-bold text-slate-500">
              <span>السؤال {st.index + 1} / {room.count}</span>
              <span className={cn("rounded-full px-4 py-1 text-lg font-black tabular-nums", reveal ? "bg-slate-100 text-slate-500" : left < 5000 ? "bg-rose-100 text-rose-700" : "bg-emerald-100 text-emerald-700")}>
                {reveal ? "⏭" : "⏱"} {fmt(left)}
              </span>
            </div>
            {!reveal && <div className="mb-4 h-2.5 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-emerald-500 transition-[width] duration-200" style={{ width: `${(left / total) * 100}%` }} /></div>}
            {q.img && <div className="mb-2 text-center"><div className="animate-float inline-block rounded-3xl bg-gradient-to-br from-amber-50 to-emerald-50 p-4"><WordPic id={q.img} size={130} /></div></div>}
            <h2 className={cn("font-display text-2xl font-black leading-10 text-royal-950 sm:text-3xl", q.img && "text-center")} dir={q.subject === "english" ? "ltr" : undefined}>{q.q}</h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {q.options.map((o, i) => {
              const isCorrect = reveal && st.correctIndex === i;
              const isWrongPick = reveal && myChoice === i && st.correctIndex !== i;
              return (
                <button
                  key={i}
                  disabled={reveal || myChoice !== null}
                  onClick={() => answer(i)}
                  className={cn(
                    "flex items-center gap-3 rounded-2xl p-5 text-right text-lg font-extrabold text-white shadow-md transition active:scale-[0.98]",
                    reveal ? (isCorrect ? "bg-emerald-600 ring-4 ring-emerald-300" : isWrongPick ? "bg-rose-600 opacity-90" : "bg-slate-400 opacity-60") : myChoice === i ? "bg-royal-900 ring-4 ring-gold-400" : myChoice !== null ? "bg-slate-400 opacity-60" : OPT_STYLE[i],
                  )}
                >
                  <span className="text-2xl opacity-80">{OPT_SHAPE[i]}</span>
                  <span className={cn("flex-1", q.subject === "english" && "text-left text-2xl")} dir={q.subject === "english" ? "ltr" : undefined}>{o}</span>
                  {isCorrect && <span className="text-2xl">✓</span>}
                  {isWrongPick && <span className="text-2xl">✗</span>}
                </button>
              );
            })}
          </div>
          <div className="card p-4 text-center text-sm font-bold">
            {!reveal && myChoice === null && "اختر إجابتك بسرعة — السرعة تمنحك نقاطاً إضافية ⚡"}
            {!reveal && myChoice !== null && `✓ تم تسجيل إجابتك — أجاب ${st.answeredNow} من ${st.playersCount}`}
            {reveal && (myChoice === null ? "⌛ انتهى الوقت دون إجابة" : myChoice === st.correctIndex ? "🎯 إجابة صحيحة! أحسنت" : "حاول في السؤال القادم 💪")}
          </div>
        </div>
        {side}
      </div>
    </div>
  );
}
