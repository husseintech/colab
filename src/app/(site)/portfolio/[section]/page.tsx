import Link from "next/link";
import { notFound } from "next/navigation";
import { Check } from "lucide-react";
import type { Metadata } from "next";
import {
  getActivities,
  getApprovedTutors,
  getApprovedVolunteers,
  getHonorRoll,
  getPeerSessions,
  getPlan,
  getSettings,
  getSurveyResults,
} from "@/lib/queries";
import { DOMAINS, SECTIONS, SECTION_MAP, isSectionKey } from "@/lib/site";
import PageHero from "@/components/PageHero";
import ActivityCard from "@/components/ActivityCard";
import EmptyState from "@/components/EmptyState";
import PlanTable from "@/components/sections/PlanTable";
import Survey from "@/components/sections/Survey";
import PeerRegister from "@/components/sections/PeerRegister";
import VolunteerRegister from "@/components/sections/VolunteerRegister";
import ShuraForm from "@/components/sections/ShuraForm";
import HonorBoard from "@/components/sections/HonorBoard";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ section: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { section } = await params;
  return { title: isSectionKey(section) ? SECTION_MAP[section].title : "قسم غير موجود" };
}

export default async function SectionPage({ params }: Props) {
  const { section: key } = await params;
  if (!isSectionKey(key)) notFound();
  const section = SECTION_MAP[key];
  const domain = DOMAINS[section.domain];
  const activities = await getActivities(key);
  const idx = SECTIONS.findIndex((s) => s.key === key);
  const prev = SECTIONS[idx - 1];
  const next = SECTIONS[idx + 1];

  let special: React.ReactNode = null;
  switch (key) {
    case "taawun-portal":
      special = <PlanTable items={await getPlan()} />;
      break;
    case "partnership-survey": {
      const [results, settings] = await Promise.all([getSurveyResults(), getSettings()]);
      special = <Survey initial={results} open={settings.survey_open === "true"} />;
      break;
    }
    case "peers-of-giving": {
      const [tutors, sessions] = await Promise.all([getApprovedTutors(), getPeerSessions(30)]);
      special = (
        <div className="grid gap-8 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <PeerRegister />
          </div>
          <div className="space-y-8 lg:col-span-3">
            <div className="card p-6">
              <h3 className="font-display text-xl font-extrabold text-royal-900">الأقران المعطاؤون ({tutors.length.toLocaleString("ar-EG")})</h3>
              {tutors.length ? (
                <div className="mt-4 flex flex-wrap gap-2">
                  {tutors.map((t) => (
                    <span key={t.id} className="chip bg-emerald-50 px-3 py-1.5 text-sm text-emerald-800 ring-1 ring-emerald-200">
                      {t.fullName} • {t.grade} • {t.subject}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="mt-3 text-sm text-slate-500">لم يُعتمد أي قرين بعد — كن الأول!</p>
              )}
            </div>
            <div className="card overflow-hidden">
              <h3 className="px-6 pt-6 font-display text-xl font-extrabold text-royal-900">سجل الجلسات الموثقة</h3>
              {sessions.length ? (
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-slate-50 text-slate-600">
                      <tr>
                        <th className="px-4 py-3 text-right">التاريخ</th>
                        <th className="px-4 py-3 text-right">القرين</th>
                        <th className="px-4 py-3 text-right">المادة / الموضوع</th>
                        <th className="px-4 py-3 text-right">المستفيدون</th>
                        <th className="px-4 py-3 text-right">المدة</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {sessions.map((s) => (
                        <tr key={s.id}>
                          <td className="whitespace-nowrap px-4 py-3">{formatDate(s.sessionDate)}</td>
                          <td className="px-4 py-3">{s.tutorName ?? "—"}</td>
                          <td className="px-4 py-3">{s.subject}{s.topic ? ` — ${s.topic}` : ""}</td>
                          <td className="px-4 py-3">{s.beneficiariesCount.toLocaleString("ar-EG")}</td>
                          <td className="px-4 py-3">{s.durationMinutes.toLocaleString("ar-EG")} د</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="p-6 text-sm text-slate-500">لم تُوثَّق جلسات بعد.</p>
              )}
            </div>
          </div>
        </div>
      );
      break;
    }
    case "volunteer-team": {
      const vols = await getApprovedVolunteers();
      special = (
        <div className="grid gap-8 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <VolunteerRegister />
          </div>
          <div className="card p-6 lg:col-span-3">
            <h3 className="font-display text-xl font-extrabold text-royal-900">أعضاء الفريق ({vols.length.toLocaleString("ar-EG")})</h3>
            {vols.length ? (
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {vols.map((v) => (
                  <div key={v.id} className="flex items-center gap-3 rounded-xl bg-amber-50 p-3 ring-1 ring-amber-100">
                    <span className="grid h-10 w-10 place-items-center rounded-full bg-amber-200 font-bold text-amber-900">{v.fullName.charAt(0)}</span>
                    <div>
                      <div className="font-bold text-royal-900">{v.fullName}</div>
                      <div className="text-xs text-slate-600">الصف {v.grade}{v.skills ? ` • ${v.skills}` : ""}</div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-3 text-sm text-slate-500">باب الانضمام مفتوح — سجّل الآن!</p>
            )}
          </div>
        </div>
      );
      break;
    }
    case "shura-platform":
      special = <ShuraForm />;
      break;
    case "honor-board":
      special = <HonorBoard rows={await getHonorRoll()} />;
      break;
  }

  return (
    <>
      <PageHero
       
        title={section.title}
        subtitle={section.summary}
       
        crumbs={[
          { href: "/portfolio", label: "سجل الإنجاز" },
          { href: `/portfolio?domain=${section.domain}`, label: domain.title },
        ]}
      >
        <ul className="mt-6 flex flex-wrap gap-x-8 gap-y-2 text-sm text-royal-100">
          {section.goals.map((g) => (
            <li key={g} className="flex items-center gap-2"><Check className="h-4 w-4 text-gold-300" aria-hidden /> {g}</li>
          ))}
        </ul>
      </PageHero>

      <div className="mx-auto max-w-7xl space-y-14 px-4 py-10">
        {special && <section>{special}</section>}

        <section>
          <h2 className="mb-6 font-display text-2xl font-extrabold text-royal-900">توثيق الأنشطة ({activities.length.toLocaleString("ar-EG")})</h2>
          {activities.length ? (
            <div className="grid gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {activities.map((a) => (
                <ActivityCard key={a.id} a={a} />
              ))}
            </div>
          ) : (
            <EmptyState title="لم يُوثَّق أي نشاط في هذا القسم بعد" hint="أضف الأنشطة مع الصور والفيديوهات من لوحة تحكم الإدارة." />
          )}
        </section>

        <nav className="flex flex-wrap justify-between gap-3 border-t border-slate-200 pt-6">
          {prev ? (
            <Link href={`/portfolio/${prev.key}`} className="btn-ghost">→ {prev.title}</Link>
          ) : <span />}
          {next && <Link href={`/portfolio/${next.key}`} className="btn-ghost">{next.title} ←</Link>}
        </nav>
      </div>
    </>
  );
}
