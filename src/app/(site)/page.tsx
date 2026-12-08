import Link from "next/link";
import { getActivities, getSectionCounts, getSettings, getStats } from "@/lib/queries";
import { DOMAINS, DOMAIN_ORDER, SECTIONS, SITE } from "@/lib/site";
import { lines } from "@/lib/utils";
import LiveStats from "@/components/LiveStats";
import VideoEmbed from "@/components/VideoEmbed";
import ActivityCard from "@/components/ActivityCard";
import Logo from "@/components/Logo";
import { GAMES } from "@/games/registry";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [settings, stats, latest, counts] = await Promise.all([
    getSettings(),
    getStats(),
    getActivities(undefined, 6),
    getSectionCounts(),
  ]);
  const goals = lines(settings.goals);

  return (
    <>
      {/* ===== البطل ===== */}
      <section className="bg-pattern relative overflow-hidden bg-gradient-to-br from-royal-800 via-royal-900 to-royal-950 text-white">
        <div className="absolute -left-24 -top-24 h-96 w-96 rounded-full bg-emerald-500/20 blur-3xl" />
        <div className="absolute -bottom-32 right-0 h-96 w-96 rounded-full bg-gold-400/20 blur-3xl" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 md:grid-cols-5 md:py-24">
          <div className="md:col-span-3">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-sm ring-1 ring-white/20">
              <span className="h-2 w-2 rounded-full bg-gold-300" />
              {SITE.ministry} • برنامج تعزيز القيم {SITE.year}
            </div>
            <h1 className="font-display text-4xl font-black leading-tight md:text-6xl">
              {settings.hero_title}
            </h1>
            <p className="mt-3 font-ruqaa text-3xl text-gold-300 md:text-4xl">قيمة التعاون داخل المدارس</p>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-royal-100">{settings.hero_subtitle}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/portfolio" className="btn-gold text-base">📂 سجل الإنجاز الإلكتروني</Link>
              <Link href="/games/login" className="btn bg-emerald-500/90 text-white hover:bg-emerald-500">🎒 دخول الطلبة</Link>
              <Link href="/games" className="btn bg-white/10 text-white ring-1 ring-white/30 hover:bg-white/20">🎮 الألعاب التعليمية</Link>
              <Link href="/portfolio/partnership-survey" className="btn bg-white/10 text-white ring-1 ring-white/30 hover:bg-white/20">🗳️ شارك في الاستفتاء</Link>
            </div>
          </div>
          <div className="md:col-span-2">
            <div className="animate-float mx-auto max-w-sm rounded-3xl bg-white/10 p-8 text-center ring-1 ring-white/20 backdrop-blur">
              <Logo large className="mx-auto h-32 w-32 drop-shadow-xl" />
              <div className="mt-4 font-display text-2xl font-extrabold">{SITE.school}</div>
              <div className="mt-1 text-royal-200">{SITE.directorate}</div>
              <div className="mx-auto my-4 h-px w-24 bg-gold-300/60" />
              <div className="font-naskh text-xl text-gold-200">{SITE.principalTitle}</div>
              <div className="font-naskh text-2xl font-bold">{SITE.principal}</div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== الإحصائيات الحية ===== */}
      <section className="relative z-10 mx-auto -mt-10 max-w-7xl px-4">
        <LiveStats initial={stats} />
      </section>

      {/* ===== التعريف والأهداف ===== */}
      <section className="mx-auto mt-20 grid max-w-7xl gap-10 px-4 md:grid-cols-2">
        <div>
          <span className="chip bg-royal-100 text-royal-800">عن المبادرة</span>
          <h2 className="section-title mt-3">لماذا قيمة التعاون؟</h2>
          <p className="mt-5 text-lg leading-9 text-slate-700">{settings.intro_text}</p>
          <blockquote className="mt-6 rounded-2xl border-r-4 border-gold-400 bg-gold-50 p-5 font-naskh text-xl leading-9 text-gold-900">
            «وَتَعَاوَنُوا عَلَى الْبِرِّ وَالتَّقْوَىٰ ۖ وَلَا تَعَاوَنُوا عَلَى الْإِثْمِ وَالْعُدْوَانِ»
            <span className="mt-1 block text-sm text-gold-700">سورة المائدة: 2</span>
          </blockquote>
        </div>
        <div className="card p-6 md:p-8">
          <h3 className="font-display text-2xl font-extrabold text-royal-900">🎯 أهداف المبادرة</h3>
          <ul className="mt-5 space-y-3">
            {goals.map((g, i) => (
              <li key={i} className="flex items-start gap-3">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-emerald-100 font-bold text-emerald-700">
                  {(i + 1).toLocaleString("ar-EG")}
                </span>
                <span className="pt-1 leading-7 text-slate-700">{g}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ===== المجالات الأربعة ===== */}
      <section className="mx-auto mt-20 max-w-7xl px-4">
        <div className="text-center">
          <span className="chip bg-emerald-100 text-emerald-800">سجل الإنجاز الإلكتروني</span>
          <h2 className="section-title mt-3">أربعة مجالات… عشرة برامج تعاونية</h2>
          <p className="mx-auto mt-3 max-w-2xl text-slate-600">مُنظَّمة وفق مجالات استبانة التحكيم، وكل برنامج موثّق بالصور والفيديو ومؤشرات الإنجاز.</p>
        </div>
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {DOMAIN_ORDER.map((d) => {
            const dom = DOMAINS[d];
            const secs = SECTIONS.filter((s) => s.domain === d);
            return (
              <div key={d} className="card overflow-hidden">
                <div className={`bg-pattern bg-gradient-to-l ${dom.bg} p-6 text-white`}>
                  <div className="flex items-center gap-3">
                    <span className="text-4xl">{dom.icon}</span>
                    <div>
                      <h3 className="font-display text-2xl font-extrabold">{dom.title}</h3>
                      <p className="text-sm text-white/85">{dom.desc}</p>
                    </div>
                  </div>
                </div>
                <ul className="divide-y divide-slate-100">
                  {secs.map((s) => (
                    <li key={s.key}>
                      <Link href={`/portfolio/${s.key}`} className="flex items-center gap-4 px-6 py-4 transition hover:bg-royal-50">
                        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-slate-100 text-2xl">{s.icon}</span>
                        <span className="flex-1">
                          <span className="block font-bold text-royal-900">{s.num}. {s.title}</span>
                          <span className="line-clamp-1 text-sm text-slate-500">{s.summary}</span>
                        </span>
                        <span className="chip bg-royal-50 text-royal-700">{(counts[s.key] ?? 0).toLocaleString("ar-EG")} نشاط</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </section>

      {/* ===== الفيديو الوثائقي ===== */}
      <section className="mt-20 bg-royal-950 py-16 text-white">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 md:grid-cols-5">
          <div className="md:col-span-2">
            <span className="chip bg-gold-400 text-royal-950">🎬 الفيلم الوثائقي</span>
            <h2 className="mt-3 font-display text-3xl font-extrabold md:text-4xl">حكاية التعاون في مدرسة المنصور</h2>
            <p className="mt-4 leading-8 text-royal-200">
              فيلم وثائقي قصير يرصد محطات المبادرة: من التخطيط التشاركي، إلى أقران العطاء، والعمل التطوعي، وصولاً إلى بيئة مدرسية يصنعها الجميع.
            </p>
          </div>
          <div className="md:col-span-3">
            {settings.documentary_url ? (
              <VideoEmbed url={settings.documentary_url} title="الفيديو الوثائقي للمبادرة" />
            ) : (
              <div className="grid aspect-video place-items-center rounded-2xl bg-white/5 text-center ring-1 ring-white/15">
                <div>
                  <div className="text-6xl">🎥</div>
                  <p className="mt-3 text-royal-200">سيُعرض الفيديو الوثائقي هنا فور إضافته من لوحة الإدارة</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ===== أحدث الأنشطة ===== */}
      <section className="mx-auto mt-20 max-w-7xl px-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="chip bg-gold-100 text-gold-800">آخر التوثيقات</span>
            <h2 className="section-title mt-3">أحدث الأنشطة الموثقة</h2>
          </div>
          <Link href="/portfolio" className="btn-ghost">عرض الكل ←</Link>
        </div>
        {latest.length ? (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {latest.map((a) => (
              <ActivityCard key={a.id} a={a} />
            ))}
          </div>
        ) : (
          <div className="card mt-8 p-10 text-center text-slate-500">لم تُوثَّق أنشطة بعد. أضف الأنشطة من لوحة الإدارة لتظهر هنا.</div>
        )}
      </section>

      {/* ===== الألعاب ===== */}
      <section className="mx-auto mt-20 max-w-7xl px-4">
        <div className="bg-pattern overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-600 via-teal-700 to-royal-800 p-8 text-white md:p-12">
          <div className="grid items-center gap-8 md:grid-cols-2">
            <div>
              <span className="chip bg-white/20">🎮 تعلّم باللعب</span>
              <h2 className="mt-3 font-display text-3xl font-black md:text-4xl">مركز الألعاب التعليمية</h2>
              <p className="mt-4 leading-8 text-white/90">
                ادخل بحسابك المدرسي، والعب، واجمع النقاط والشارات، وتنافس بروح الفريق في لوحة المتصدرين.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href="/games" className="btn-gold">ابدأ اللعب</Link>
                <Link href="/games/leaderboard" className="btn bg-white/15 text-white ring-1 ring-white/30 hover:bg-white/25">🏅 المتصدرون</Link>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {GAMES.map((g) => (
                <div key={g.slug} className="rounded-2xl bg-white/10 p-4 text-center ring-1 ring-white/20">
                  <div className="text-4xl">{g.icon}</div>
                  <div className="mt-2 text-sm font-bold">{g.title}</div>
                  {!g.available && <div className="mt-1 text-xs text-white/70">قريباً</div>}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
