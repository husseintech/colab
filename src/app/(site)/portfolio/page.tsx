import Link from "next/link";
import type { Metadata } from "next";
import { getActivities, getSectionCounts } from "@/lib/queries";
import { DOMAINS, DOMAIN_ORDER, SECTIONS, type DomainKey } from "@/lib/site";
import PageHero from "@/components/PageHero";
import ActivityCard from "@/components/ActivityCard";
import EmptyState from "@/components/EmptyState";
import { DOMAIN_TONE, DomainIcon, SectionIcon } from "@/components/icons";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "سجل الإنجاز الإلكتروني" };

export default async function PortfolioPage({ searchParams }: { searchParams: Promise<{ domain?: string }> }) {
  const { domain } = await searchParams;
  const selected = domain && domain in DOMAINS ? (domain as DomainKey) : null;
  const [all, counts] = await Promise.all([getActivities(undefined, 500), getSectionCounts()]);
  const activities = selected ? all.filter((a) => a.domain === selected) : all;

  return (
    <>
      <PageHero
       
        title="سجل الإنجاز الإلكتروني"
        subtitle="توثيق شامل لأنشطة المبادرة مصنّفاً وفق مجالات التحكيم الأربعة، بالصور والفيديو والتواريخ ومؤشرات الإنجاز."
        crumbs={[{ href: "/portfolio", label: "سجل الإنجاز" }]}
      />

      <div className="mx-auto max-w-7xl px-4 py-10">
        {/* المجالات والبرامج */}
        <div className="grid gap-x-8 gap-y-10 sm:grid-cols-2 xl:grid-cols-4">
          {DOMAIN_ORDER.map((d) => (
            <div key={d}>
              <div className={`h-1.5 rounded-full ${DOMAIN_TONE[d].bar}`} />
              <h2 className="mt-4 flex items-center gap-3 font-display text-lg font-semibold text-royal-900">
                <span className={DOMAIN_TONE[d].text}><DomainIcon k={d} /></span>
                {DOMAINS[d].title.replace("مجال ", "")}
              </h2>
              <ul className="mt-3 divide-y divide-royal-100 border-y border-royal-100">
                {SECTIONS.filter((s) => s.domain === d).map((s) => (
                  <li key={s.key}>
                    <Link href={`/portfolio/${s.key}`} className="flex items-center gap-3 py-3 text-[15px] font-medium text-royal-900 hover:text-emerald-600">
                      <SectionIcon k={s.key} className="h-5 w-5 shrink-0 text-royal-400" />
                      <span className="flex-1">{s.title}</span>
                      {counts[s.key] > 0 && <span className="text-sm text-slate-500">{counts[s.key].toLocaleString("ar-EG")}</span>}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* تصفية */}
        <div className="mt-16 flex flex-wrap items-center gap-2">
          <h2 className="me-4 font-display text-2xl font-semibold text-royal-900">جميع الأنشطة</h2>
          <Link href="/portfolio" className={cn("chip px-4 py-2 text-sm", !selected ? "bg-royal-700 text-white" : "bg-white text-slate-700 ring-1 ring-slate-200")}>
            الكل ({all.length.toLocaleString("ar-EG")})
          </Link>
          {DOMAIN_ORDER.map((d) => (
            <Link
              key={d}
              href={`/portfolio?domain=${d}`}
              className={cn("chip px-4 py-2 text-sm", selected === d ? "bg-royal-700 text-white" : "bg-white text-slate-700 ring-1 ring-slate-200")}
            >
              {DOMAINS[d].short}
            </Link>
          ))}
        </div>

        <div className="mt-6">
          {activities.length ? (
            <div className="grid gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {activities.map((a) => (
                <ActivityCard key={a.id} a={a} />
              ))}
            </div>
          ) : (
            <EmptyState title="لا توجد أنشطة موثقة في هذا المجال بعد" hint="تُضاف الأنشطة من لوحة تحكم الإدارة." />
          )}
        </div>
      </div>
    </>
  );
}
