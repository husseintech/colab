"use client";

import Link from "next/link";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { BOARD_H, BOARD_W, piecePath, snapDistance, targetOf, type PuzzleState } from "@/lib/puzzle";
import { cn } from "@/lib/utils";

const COLORS = ["#e11d48", "#2563eb", "#059669", "#d97706", "#7c3aed", "#0891b2", "#be185d", "#4d7c0f", "#9a3412", "#1e40af"];

type Drag = { i: number; x: number; y: number; dx: number; dy: number; inside: boolean };

function Piece({ i, s, uid, color }: { i: number; s: PuzzleState["room"]; uid: string; color?: string }) {
  const { x, y } = targetOf(i, s.cols, s.rows);
  const d = piecePath(i, s.cols, s.rows, s.seed);
  const id = `${uid}-${i}`;
  return (
    <>
      <clipPath id={id}>
        <path d={d} />
      </clipPath>
      <image href={s.image} x={-x} y={-y} width={BOARD_W} height={BOARD_H} preserveAspectRatio="xMidYMid slice" clipPath={`url(#${id})`} />
      <path d={d} fill="none" stroke={color ?? "rgba(255,255,255,.85)"} strokeWidth={color ? 7 : 3} />
    </>
  );
}

/** تصفيق مُولَّد داخل المتصفح (لا يحتاج ملف صوت) */
function applause(ctx: AudioContext) {
  const len = Math.floor(ctx.sampleRate * 0.04);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len / 5));
  for (let k = 0; k < 500; k++) {
    const at = Math.random() * 5;
    const src = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    src.buffer = buf;
    src.playbackRate.value = 0.7 + Math.random() * 0.8;
    filter.type = "bandpass";
    filter.frequency.value = 900 + Math.random() * 1800;
    gain.gain.value = 0.35 * Math.min(1, at * 2, (5 - at) / 1.5);
    src.connect(filter).connect(gain).connect(ctx.destination);
    src.start(ctx.currentTime + at);
  }
}

export default function PuzzleGame({ code }: { code: string }) {
  const [state, setState] = useState<PuzzleState | null>(null);
  const [error, setError] = useState("");
  const [drag, setDrag] = useState<Drag | null>(null);
  const [hint, setHint] = useState(true);
  const boardRef = useRef<SVGSVGElement>(null);
  const audio = useRef<AudioContext | null>(null);
  const clapped = useRef(false);
  const playRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<Drag | null>(null);
  const lastSent = useRef(0);
  const pending = useRef(new Map<number, { x: number | null; y: number | null; until: number }>());
  const chain = useRef<Promise<unknown>>(Promise.resolve());
  const uid = useId().replace(/:/g, "");

  const load = useCallback(async () => {
    try {
      const r = await fetch(`/api/puzzle/${code}/state`, { cache: "no-store" });
      const j = await r.json();
      if (!r.ok) return setError(j.error);
      setError("");
      setState(j);
    } catch {
      /* انقطاع مؤقت: نحاول مجدداً */
    }
  }, [code]);

  useEffect(() => {
    let alive = true;
    let t: ReturnType<typeof setTimeout>;
    const tick = async () => {
      await load();
      if (alive) t = setTimeout(tick, 900);
    };
    tick();
    return () => {
      alive = false;
      clearTimeout(t);
    };
  }, [load]);

  useEffect(() => {
    if (state?.room.status !== "done" || clapped.current) return;
    clapped.current = true;
    if (audio.current) applause(audio.current);
  }, [state?.room.status]);

  // عند بدء اللعبة نُنزل الشاشة إلى اللوحة والقطع مباشرة
  useEffect(() => {
    if (state?.room.status === "playing") playRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [state?.room.status]);

  /** المتصفحات لا تسمح بالصوت إلا بعد لمسة من المستخدم */
  const unlockAudio = () => {
    audio.current ??= new AudioContext();
    void audio.current.resume();
  };

  async function join() {
    unlockAudio();
    const r = await fetch(`/api/puzzle/${code}/join`, { method: "POST" });
    if (!r.ok) setError((await r.json()).error);
    load();
  }

  /** نرسل الحركات بالترتيب حتى لا تسبق حركة قديمة حركة أحدث */
  function send(i: number, x: number | null, y: number | null, drop: boolean) {
    chain.current = chain.current
      .then(() => fetch(`/api/puzzle/${code}/move`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ i, x, y, drop }) }))
      .then(() => (drop ? load() : undefined))
      .catch(() => undefined);
  }

  function toBoard(cx: number, cy: number) {
    const svg = boardRef.current!;
    const p = new DOMPoint(cx, cy).matrixTransform(svg.getScreenCTM()!.inverse());
    const box = svg.getBoundingClientRect();
    return { x: p.x, y: p.y, inside: cx >= box.left && cx <= box.right && cy >= box.top && cy <= box.bottom };
  }

  function startDrag(e: React.PointerEvent, i: number, at: { x: number; y: number } | null) {
    if (!state || dragRef.current) return;
    e.preventDefault();
    unlockAudio();
    const w = BOARD_W / state.room.cols;
    const h = BOARD_H / state.room.rows;
    const lift = e.pointerType === "touch" ? 45 : 0; // نرفع القطعة فوق الإصبع كي تبقى مرئية
    const p = toBoard(e.clientX, e.clientY);
    const dx = at ? p.x - at.x : w / 2;
    const dy = at ? p.y - at.y : h / 2;
    const make = (cx: number, cy: number): Drag => {
      const q = toBoard(cx, cy - lift);
      return { i, dx, dy, x: q.x - dx, y: q.y - dy, inside: toBoard(cx, cy).inside || q.inside };
    };
    const move = (ev: PointerEvent) => {
      const d = make(ev.clientX, ev.clientY);
      dragRef.current = d;
      setDrag(d);
      if (d.inside && Date.now() - lastSent.current > 350) {
        lastSent.current = Date.now();
        send(i, d.x, d.y, false);
      }
    };
    const up = (ev: PointerEvent) => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      const d = ev.type === "pointercancel" ? null : make(ev.clientX, ev.clientY);
      dragRef.current = null;
      setDrag(null);
      let x = d?.inside ? d.x : null;
      let y = d?.inside ? d.y : null;
      const t = targetOf(i, state.room.cols, state.room.rows);
      if (x !== null && y !== null && Math.hypot(x - t.x, y - t.y) <= snapDistance(state.room.cols, state.room.rows)) ({ x, y } = t);
      pending.current.set(i, { x, y, until: Date.now() + 2500 });
      send(i, x, y, true);
    };
    dragRef.current = make(e.clientX, e.clientY);
    setDrag(dragRef.current);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
  }

  if (!state)
    return (
      <div className="card p-10 text-center text-slate-500">
        {error || "جارٍ التحميل..."}
        {error && (
          <div className="mt-4">
            <Link className="btn-primary" href={`/games/login?next=/games/rooms/${code}`}>تسجيل دخول الطالب</Link>
          </div>
        )}
      </div>
    );

  const s = state.room;
  const w = BOARD_W / s.cols;
  const h = BOARD_H / s.rows;
  const colorOf = (id: number | null) => COLORS[Math.max(0, state.players.findIndex((p) => p.id === id)) % COLORS.length];
  // eslint-disable-next-line react-hooks/purity
  const now = Date.now();
  // eslint-disable-next-line react-hooks/refs
  const pieces = state.pieces.map((pc) => {
    const local = pending.current.get(pc.i);
    return local && local.until > now && !pc.p && pc.o === state.meId ? { ...pc, x: local.x, y: local.y } : pc;
  });
  const placed = pieces.filter((p) => p.p).length;
  const left = Math.ceil(s.msToStart / 1000);
  const countdown = left > 0 ? `تبدأ اللعبة بعد ${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}` : "تبدأ اللعبة الآن…";
  const mine = pieces.filter((p) => !p.p && p.o === state.meId && p.x === null && p.i !== drag?.i);
  const pad = Math.min(w, h) * 0.25;
  const vb = 30;

  return (
    <div className="space-y-4 select-none">
      <div className="card flex flex-wrap items-center justify-between gap-3 p-4">
        <div>
          <h2 className="font-display text-xl font-extrabold text-royal-900">🧩 {s.title}</h2>
          <p className="text-sm text-slate-500">
            رمز الغرفة: <b className="font-mono text-lg tracking-widest text-royal-700" dir="ltr">{s.code}</b>
            {s.grade ? ` • الصف ${s.grade}` : ""}
          </p>
        </div>
        {s.status === "playing" && (
          <div className="min-w-44 flex-1 sm:max-w-xs">
            <div className="mb-1 text-sm font-bold text-emerald-700">أنجزنا معاً {placed} من {pieces.length}</div>
            <div className="h-3 overflow-hidden rounded-full bg-slate-200">
              <div className="h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${(placed / Math.max(1, pieces.length)) * 100}%` }} />
            </div>
          </div>
        )}
        {s.status !== "done" && (
          <button className="btn-ghost text-sm" onClick={() => setHint((v) => !v)}>{hint ? "إخفاء الصورة المساعدة" : "إظهار الصورة المساعدة"}</button>
        )}
      </div>

      {error && <p className="rounded-xl bg-rose-50 p-3 text-center font-bold text-rose-700">{error}</p>}

      <div className="flex flex-wrap gap-2">
        {state.players.map((p) => (
          <span key={p.id} className={cn("chip bg-white px-3 py-1.5 ring-2", !p.online && s.status !== "done" && "opacity-40")} style={{ ["--tw-ring-color" as string]: colorOf(p.id) }}>
            {p.id === state.meId ? "⭐ " : ""}{p.name}{s.status !== "waiting" ? ` • ${p.placed}` : ""}
          </span>
        ))}
        {!state.players.length && <span className="text-sm text-slate-500">لم يدخل أحد بعد</span>}
      </div>

      {s.status === "waiting" && (
        <div className="card p-6 text-center">
          <p className="mb-3 font-bold text-emerald-700">{countdown}</p>
          {!state.joined && state.meId !== null ? (
            <button className="btn-gold px-10 py-4 text-xl" onClick={join}>🙋 انضم إلى الفريق</button>
          ) : (
            <p className="font-display text-lg font-extrabold text-royal-900">⏳ في الفريق الآن {state.players.length}. استعدوا!</p>
          )}
          {state.meId === null && !state.isAdmin && <Link className="btn-primary mt-4" href={`/games/login?next=/games/rooms/${code}`}>تسجيل دخول الطالب</Link>}
        </div>
      )}

      {s.status === "playing" && !state.joined && state.meId !== null && (
        <button className="btn-gold w-full py-3" onClick={join}>🙋 انضم إلى زملائك الآن</button>
      )}

      {s.status === "done" && (
        <div className="card animate-pop bg-gradient-to-l from-gold-50 to-emerald-50 p-6 text-center">
          <div className="text-6xl">👏👏👏</div>
          <h3 className="mt-2 font-display text-2xl font-black text-emerald-800">أحسنتم! بالتعاون اكتملت اللوحة</h3>
          <p className="mt-1 text-slate-600">{s.sceneTitle} — في {Math.floor(s.seconds / 60)} دقيقة و{s.seconds % 60} ثانية</p>
          <div className="mt-4 flex flex-wrap justify-center gap-3">
            {state.certificate && <Link className="btn-gold" href={`/games/certificate/${state.certificate}`}>📜 شهادتي</Link>}
            {state.meId !== null && <Link className="btn-ghost" href="/games/profile">🎖️ ملفي</Link>}
            <button className="btn-ghost" onClick={() => { unlockAudio(); applause(audio.current!); }}>🔊 تصفيق</button>
          </div>
          {Array.from({ length: 40 }, (_, k) => (
            <span key={k} aria-hidden className="puzzle-confetti" style={{ left: `${(k * 37) % 100}%`, animationDelay: `${(k % 10) * 0.25}s`, background: COLORS[k % COLORS.length] }} />
          ))}
        </div>
      )}

      {s.status !== "waiting" && (
        <div ref={playRef} className="flex scroll-mt-24 flex-col gap-3 md:flex-row md:items-start md:justify-center">
          {s.status === "playing" && state.joined && (
            <div className="card order-2 p-3 md:order-none md:max-h-[calc(100vh-120px)] md:w-[34%] md:shrink-0 md:overflow-y-auto">
              <div className="mb-2 text-center font-display font-extrabold text-royal-900">
                {mine.length ? `قطعي (${mine.length}) — اسحب كل قطعة إلى مكانها` : "أنهيت قطعك 👏 شجّع زملاءك وساعدهم بالإشارة إلى المكان"}
              </div>
              <div dir="ltr" className={cn("grid items-center gap-2", mine.length > 12 ? "grid-cols-3" : "grid-cols-2")}>
                {mine.map((pc) => (
                  <svg
                    key={pc.i}
                    viewBox={`${-pad} ${-pad} ${w + pad * 2} ${h + pad * 2}`}
                    className="w-full cursor-grab touch-none rounded-xl bg-slate-100 drop-shadow-md hover:bg-amber-100"
                    onPointerDown={(e) => startDrag(e, pc.i, null)}
                  >
                    <Piece i={pc.i} s={s} uid={`${uid}t`} color={colorOf(state.meId)} />
                  </svg>
                ))}
              </div>
            </div>
          )}
          <div dir="ltr" className="sticky top-24 z-10 mx-auto w-full min-w-0 md:static md:flex-1" style={{ maxWidth: "max(360px, calc((100vh - 120px) * 1.45))" }}>
            <svg ref={boardRef} viewBox={`${-vb} ${-vb} ${BOARD_W + vb * 2} ${BOARD_H + vb * 2}`} className="w-full rounded-2xl bg-amber-50 shadow-lg ring-1 ring-amber-200">
              <rect width={BOARD_W} height={BOARD_H} fill="#fff" />
              {(hint || s.status === "done") && (
                <image href={s.image} width={BOARD_W} height={BOARD_H} preserveAspectRatio="xMidYMid slice" opacity={s.status === "done" ? 1 : 0.22} />
              )}
              {s.status === "playing" && (
                <>
                  {pieces.map((pc) => {
                    const t = targetOf(pc.i, s.cols, s.rows);
                    return <path key={pc.i} transform={`translate(${t.x},${t.y})`} d={piecePath(pc.i, s.cols, s.rows, s.seed)} fill="none" stroke="#cbd5e1" strokeWidth={2} />;
                  })}
                  {pieces.filter((p) => p.p).map((pc) => {
                    const t = targetOf(pc.i, s.cols, s.rows);
                    return (
                      <g key={pc.i} transform={`translate(${t.x},${t.y})`}>
                        <Piece i={pc.i} s={s} uid={`${uid}b`} />
                      </g>
                    );
                  })}
                  {pieces.filter((p) => !p.p && p.x !== null && p.i !== drag?.i).map((pc) => (
                    <g
                      key={pc.i}
                      style={{ transform: `translate(${pc.x}px, ${pc.y}px)`, transition: "transform .8s linear", cursor: pc.o === state.meId ? "grab" : "default", touchAction: "none" }}
                      onPointerDown={pc.o === state.meId ? (e) => startDrag(e, pc.i, { x: pc.x!, y: pc.y! }) : undefined}
                    >
                      <Piece i={pc.i} s={s} uid={`${uid}b`} color={colorOf(pc.o)} />
                    </g>
                  ))}
                  {drag && (
                    <g transform={`translate(${drag.x},${drag.y})`} style={{ filter: "drop-shadow(0 12px 10px rgba(0,0,0,.35))", pointerEvents: "none" }}>
                      <Piece i={drag.i} s={s} uid={`${uid}d`} color={colorOf(state.meId)} />
                    </g>
                  )}
                </>
              )}
            </svg>
          </div>
        </div>
      )}
    </div>
  );
}
