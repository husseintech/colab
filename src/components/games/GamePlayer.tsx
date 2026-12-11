"use client";

import Link from "next/link";
import { useState } from "react";
import { GAME_COMPONENTS } from "@/games/components";
import { GAME_MAP } from "@/games/registry";
import type { BadgeDef } from "@/lib/badges";

type Result = { score: number; maxScore: number; durationSec: number; speedBonus?: number };

export default function GamePlayer({ slug, title, student }: { slug: string; title: string; student: { name: string } | null }) {
  const Game = GAME_COMPONENTS[slug];
  const [phase, setPhase] = useState<"intro" | "play" | "done">("intro");
  const [round, setRound] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const [saved, setSaved] = useState<{ ok: boolean; msg: string; badges: BadgeDef[]; points?: number } | null>(null);

  async function finish(r: Result) {
    setResult(r);
    setPhase("done");
    if (!student) return;
    try {
      const res = await fetch("/api/games/score", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ gameSlug: slug, ...r }),
      });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error);
      setSaved({ ok: true, msg: "تم حفظ نتيجتك في ملفك ✔", badges: j.newBadges ?? [], points: j.totals?.points });
    } catch (e) {
      setSaved({ ok: false, msg: (e as Error).message || "تعذّر حفظ النتيجة", badges: [] });
    }
  }

  if (!Game) return <p className="text-center text-slate-500">هذه اللعبة غير متاحة حالياً.</p>;

  if (phase === "intro")
    return (
      <div className="card p-8 text-center">
        <div className="text-7xl">🚀</div>
        <h2 className="mt-4 font-display text-2xl font-black text-royal-900">مستعد لـ {title}؟</h2>
        <p className="mx-auto mt-3 max-w-lg leading-8 text-slate-600">
          {GAME_MAP[slug]?.intro ?? "عشر جولات متنوعة. لكل جولة ١٠ نقاط، وإذا أخطأت في المحاولة الأولى تحصل على ٥ نقاط عند الإجابة الصحيحة في المحاولة الثانية."}
        </p>
        {!student && (
          <p className="mx-auto mt-4 max-w-lg rounded-xl bg-amber-50 p-3 text-sm text-amber-800">
            أنت تلعب كزائر — لن تُحفظ نقاطك.{" "}
            <Link href={`/games/login?next=/games/${slug}`} className="font-bold underline">سجّل الدخول</Link> لتحفظ نقاطك وتحصل على الشارات.
          </p>
        )}
        <button className="btn-emerald mt-6 px-10 py-3 text-lg" onClick={() => setPhase("play")}>ابدأ ▶</button>
      </div>
    );

  if (phase === "play") return <Game key={round} onFinish={finish} studentName={student?.name} />;

  const pct = result ? Math.round((result.score / result.maxScore) * 100) : 0;
  return (
    <div className="card animate-pop p-8 text-center">
      <div className="text-7xl">{pct >= 90 ? "🏆" : pct >= 70 ? "🌟" : pct >= 50 ? "👏" : "💪"}</div>
      <h2 className="mt-3 font-display text-3xl font-black text-royal-900">
        {pct >= 90 ? "مذهل!" : pct >= 70 ? "أحسنت!" : pct >= 50 ? "جيد جداً!" : "استمر في المحاولة!"}
      </h2>
      <div className="mx-auto mt-6 grid max-w-md grid-cols-3 gap-3">
        <div className="rounded-2xl bg-gold-50 p-4">
          <div className="font-display text-3xl font-black text-gold-700">{result?.score.toLocaleString("ar-EG")}</div>
          <div className="text-xs text-slate-500">من {result?.maxScore.toLocaleString("ar-EG")}</div>
        </div>
        <div className="rounded-2xl bg-emerald-50 p-4">
          <div className="font-display text-3xl font-black text-emerald-700">{pct.toLocaleString("ar-EG")}٪</div>
          <div className="text-xs text-slate-500">النسبة</div>
        </div>
        <div className="rounded-2xl bg-royal-50 p-4">
          <div className="font-display text-3xl font-black text-royal-700">{result?.durationSec.toLocaleString("ar-EG")}</div>
          <div className="text-xs text-slate-500">ثانية</div>
        </div>
      </div>
      {!!result?.speedBonus && (
        <p className="mx-auto mt-4 max-w-md rounded-2xl bg-sky-50 p-3 font-bold text-sky-800">
          ⚡ مكافأة السرعة: +{result.speedBonus.toLocaleString("ar-EG")} نقطة — كلما أجبت أسرع ربحت أكثر!
        </p>
      )}
      {saved && (
        <p className={`mt-5 text-sm font-bold ${saved.ok ? "text-emerald-700" : "text-rose-700"}`}>
          {saved.msg} {saved.points !== undefined && `— مجموع نقاطك: ${saved.points.toLocaleString("ar-EG")}`}
        </p>
      )}
      {saved?.badges.length ? (
        <div className="mx-auto mt-6 max-w-md rounded-2xl bg-gradient-to-br from-gold-100 to-gold-50 p-5 ring-2 ring-gold-300">
          <div className="font-bold text-gold-900">🎉 شارات جديدة!</div>
          <div className="mt-3 flex flex-wrap justify-center gap-3">
            {saved.badges.map((b) => (
              <div key={b.code} className="animate-pop rounded-xl bg-white px-4 py-3 shadow">
                <div className="text-3xl">{b.icon}</div>
                <div className="text-sm font-bold">{b.title}</div>
              </div>
            ))}
          </div>
        </div>
      ) : null}
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button className="btn-emerald" onClick={() => { setRound((r) => r + 1); setSaved(null); setPhase("play"); }}>🔁 العب مرة أخرى</button>
        <Link href="/games/leaderboard" className="btn-ghost">🏅 لوحة المتصدرين</Link>
        <Link href="/games" className="btn-ghost">🎮 الألعاب</Link>
      </div>
    </div>
  );
}
