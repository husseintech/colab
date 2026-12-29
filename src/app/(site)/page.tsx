import Link from "next/link";
import { ArrowLeft, CalendarDays, Users } from "lucide-react";
import { getActivities, getSectionCounts, getSettings, getStats } from "@/lib/queries";
import { DOMAINS, DOMAIN_ORDER, SECTIONS, SITE, type DomainKey } from "@/lib/site";
import { formatDate, lines } from "@/lib/utils";
import LiveStats from "@/components/LiveStats";
import VideoEmbed from "@/components/VideoEmbed";
import CoverImage from "@/components/CoverImage";
import CooperationRing, { type RingDomain } from "@/components/CooperationRing";
import { DOMAIN_TONE, DomainIcon, SectionIcon } from "@/components/icons";
import { GAMES } from "@/games/registry";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [settings, stats, all, counts] = await Promise.all([getSettings(), getStats(), getActivities(undefined, 200), getSectionCounts()]);
  const goals = lines(settings.goals);
  const photos = all.reduce((n, a) => n + a.imageUrls.length, 0);
  const [lead, ...rest] = all.filter((a) => a.imageUrls.length);
  const ring: RingDomain[] = DOMAIN_ORDER.map((d) => {
    const mine = all.filter((a) => a.domain === d);
    const a = mine.find((x) => x.imageUrls.length);
    return { key: d, title: DOMAINS[d].short, count: mine.length, activity: a ? { id: a.id, title: a.title, image: a.imageUrls[0] } : null };
  });
  const initial: DomainKey = ring.find((r) => r.key === "achievement" && r.activity)?.key ?? ring.find((r) => r.activity)?.key ?? "planning";

  return (
    <>
      {/* ===== الواجهة: حلقة التعاون ===== */}
      <div className="relative isolate overflow-x-clip" data-cursor-label>
        {/* صورة المدرسة: كاملة الوضوح من الأعلى وتذوب في بياض الصفحة نحو الأسفل */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/school.webp" alt="" fetchPriority="high" className="hero-school" />
      <section className="mx-auto grid max-w-7xl items-center gap-12 px-4 pb-14 pt-44 sm:pt-52 lg:pt-14 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
        <div className="hero-veil">
          <h1 className="text-balance font-display text-[2.6rem] font-bold leading-[1.3] text-royal-900 sm:text-6xl sm:leading-[1.25] xl:text-7xl xl:leading-[1.22]">
            {settings.hero_title}
          </h1>
          <p className="mt-6 max-w-xl text-lg font-medium leading-9 text-royal-900">{settings.hero_subtitle}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/portfolio" className="btn-primary px-7 py-3.5">تصفّح سجل الإنجاز</Link>
            <Link href="/games" className="btn-ghost px-7 py-3.5">العب وتعلّم</Link>
          </div>
        </div>
        <CooperationRing domains={ring} initial={initial} />
      </section>
      </div>

      <section className="bg-royal-900" aria-label="أرقام المبادرة">
        <div className="mx-auto max-w-7xl px-4 py-9">
          <LiveStats initial={stats} extra={[{ value: photos, label: "صورة في المعرض" }]} />
        </div>
      </section>

      {/* ===== أحدث الأنشطة ===== */}
      {lead && (
        <section className="mx-auto mt-20 max-w-7xl px-4">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="section-title">أحدث ما أنجزناه معاً</h2>
            <Link href="/portfolio" className="flex items-center gap-2 font-semibold text-royal-700 hover:underline">
              كل الأنشطة <ArrowLeft className="h-5 w-5" aria-hidden />
            </Link>
          </div>
          <div className="mt-8 grid gap-10 lg:grid-cols-12">
            <Link href={`/activities/${lead.id}`} className="group lg:col-span-7">
              <div className="aspect-[16/10] overflow-hidden rounded-3xl bg-royal-50">
                <CoverImage src={lead.imageUrls[0]} />
              </div>
              <h3 className="mt-5 font-display text-2xl font-medium leading-10 text-royal-900 decoration-gold-400 decoration-2 underline-offset-8 group-hover:underline">{lead.title}</h3>
              <p className="mt-2 line-clamp-3 max-w-2xl leading-8 text-slate-600">{lead.description}</p>
              <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm text-slate-500">
                <span className="flex items-center gap-1.5"><CalendarDays className="h-4 w-4" aria-hidden /> {formatDate(lead.activityDate)}</span>
                {lead.participantsCount > 0 && <span className="flex items-center gap-1.5"><Users className="h-4 w-4" aria-hidden /> {lead.participantsCount.toLocaleString("ar-EG")} مشاركاً</span>}
              </div>
            </Link>
            <ul className="divide-y divide-royal-100 lg:col-span-5">
              {rest.slice(0, 5).map((a) => (
                <li key={a.id} className="py-4 first:pt-0 last:pb-0">
                  <Link href={`/activities/${a.id}`} className="group flex gap-4">
                    <div className="h-24 w-28 shrink-0 overflow-hidden rounded-2xl bg-royal-50 sm:w-32">
                      <CoverImage src={a.imageUrls[0]} />
                    </div>
                    <div className="min-w-0">
                      <h3 className="line-clamp-2 font-display font-medium leading-7 text-royal-900 decoration-gold-400 decoration-2 underline-offset-4 group-hover:underline">{a.title}</h3>
                      <div className="mt-1.5 flex items-center gap-2 text-sm text-slate-500">
                        <span className={`h-2.5 w-2.5 rounded-full ${DOMAIN_TONE[a.domain as DomainKey]?.bar}`} aria-hidden />
                        {DOMAINS[a.domain as DomainKey]?.short}، {formatDate(a.activityDate)}
                      </div>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* ===== المجالات والبرامج ===== */}
      <section className="mt-24 bg-cream py-20">
        <div className="mx-auto max-w-7xl px-4">
          <h2 className="section-title">أربعة مجالات وعشرة برامج</h2>
          <p className="mt-3 max-w-2xl leading-8 text-slate-600">مرتبة وفق مجالات استبانة التحكيم، ولكل برنامج صوره وفيديوهاته ومؤشرات إنجازه.</p>
          <div className="mt-10 grid gap-x-8 gap-y-12 sm:grid-cols-2 xl:grid-cols-4">
            {DOMAIN_ORDER.map((d) => (
              <div key={d}>
                <div className={`h-1.5 rounded-full ${DOMAIN_TONE[d].bar}`} />
                <div className={`mt-5 flex items-center gap-3 ${DOMAIN_TONE[d].text}`}>
                  <DomainIcon k={d} className="h-7 w-7" />
                  <h3 className="font-display text-xl font-semibold text-royal-900">{DOMAINS[d].title.replace("مجال ", "")}</h3>
                </div>
                <p className="mt-2 min-h-14 text-sm leading-7 text-slate-600">{DOMAINS[d].desc}</p>
                <ul className="mt-4 divide-y divide-royal-100 border-y border-royal-100">
                  {SECTIONS.filter((s) => s.domain === d).map((s) => (
                    <li key={s.key}>
                      <Link href={`/portfolio/${s.key}`} className="flex items-center gap-3 py-3.5 font-medium text-royal-900 hover:text-emerald-600">
                        <SectionIcon k={s.key} className="h-5 w-5 shrink-0 text-royal-400" />
                        <span className="flex-1 text-[15px] leading-6">{s.title}</span>
                        {counts[s.key] > 0 && <span className="text-sm text-slate-500">{counts[s.key].toLocaleString("ar-EG")}</span>}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== عن المبادرة ===== */}
      <section className="mx-auto mt-20 max-w-7xl px-4">
        <blockquote className="mx-auto max-w-4xl text-center font-naskh text-3xl leading-[2] text-royal-900 md:text-[2.6rem]">
          ﴿وَتَعَاوَنُوا عَلَى الْبِرِّ وَالتَّقْوَىٰ ۖ وَلَا تَعَاوَنُوا عَلَى الْإِثْمِ وَالْعُدْوَانِ﴾
          <footer className="mt-2 font-sans text-base text-slate-500">سورة المائدة، الآية 2</footer>
        </blockquote>
        <div className="mt-16 grid gap-12 lg:grid-cols-2 lg:gap-20">
          <div>
            <h2 className="section-title">لماذا قيمة التعاون؟</h2>
            <p className="mt-5 text-lg leading-9 text-slate-600">{settings.intro_text}</p>
          </div>
          <div>
            <h2 className="section-title">ما نسعى إليه</h2>
            <ul className="mt-5 divide-y divide-royal-100">
              {goals.map((g) => (
                <li key={g} className="py-3.5 leading-8 text-royal-900">{g}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ===== الفيديو الوثائقي (يظهر عند إضافته من لوحة الإدارة) ===== */}
      {settings.documentary_url && (
        <section className="mx-auto mt-20 max-w-5xl px-4">
          <h2 className="section-title mb-8 text-center">حكاية التعاون في {SITE.school}</h2>
          <VideoEmbed url={settings.documentary_url} title="الفيديو الوثائقي للمبادرة" />
        </section>
      )}

      {/* ===== الألعاب ===== */}
      <section className="mx-auto mt-24 max-w-7xl px-4">
        <div className="grid items-center gap-10 rounded-3xl bg-emerald-600 p-7 text-white md:p-12 lg:grid-cols-[1fr_1.35fr]">
          <div>
            <h2 className="font-display text-3xl font-semibold leading-snug md:text-4xl">تعلّم والعب مع زملائك</h2>
            <p className="mt-4 leading-8 text-emerald-50">{GAMES.length.toLocaleString("ar-EG")} لعبة للصفوف من الأول إلى الرابع، وغرف تحدٍّ يلعب فيها الطلبة معاً في الوقت نفسه.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/games" className="btn bg-white text-emerald-700 hover:bg-emerald-50">ابدأ اللعب</Link>
              <Link href="/games/rooms" className="btn text-white ring-1 ring-white/50 hover:bg-emerald-700">غرف التحدي</Link>
            </div>
          </div>
          <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4">
            {GAMES.slice(0, 8).map((g, i) => (
              <li key={g.slug} className={i > 5 ? "hidden sm:block" : undefined}>
                <Link href={`/games/${g.slug}`} className="flex h-full flex-col items-center gap-2 rounded-2xl bg-white px-2 py-5 text-center text-royal-900 hover:bg-emerald-50">
                  <span className="text-4xl" aria-hidden>{g.icon}</span>
                  <span className="text-sm font-semibold leading-6">{g.title.split(" — ").pop()}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
