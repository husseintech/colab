import Link from "next/link";
import type { Metadata } from "next";
import { getActivities, getSectionCounts } from "@/lib/queries";
import { DOMAINS, DOMAIN_ORDER, SECTIONS, type DomainKey } from "@/lib/site";
import PageHero from "@/components/PageHero";
import ActivityCard from "@/components/ActivityCard";
import EmptyState from "@/components/EmptyState";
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
        icon="📂"
        title="سجل الإنجاز الإلكتروني"
        subtitle="توثيق شامل لأنشطة المبادرة مصنّفاً وفق مجالات التحكيم الأربعة، بالصور والفيديو والتواريخ ومؤشرات الإنجاز."
        crumbs={[{ href: "/portfolio", label: "سجل الإنجاز" }]}
      />

      <div className="mx-auto max-w-7xl px-4 py-10">
        {/* بطاقات المجالات والأقسام */}
        <div className="grid gap-5 lg:grid-cols-4 md:grid-cols-2">
          {DOMAIN_ORDER.map((d) => {
            const dom = DOMAINS[d];
            const secs = SECTIONS.filter((s) => s.domain === d);
            const total = secs.reduce((n, s) => n + (counts[s.key] ?? 0), 0);
            return (
              <div key={d} className="card overflow-hidden">
                <div className={`bg-gradient-to-l ${dom.bg} px-5 py-4 text-white`}>
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-lg font-extrabold">{dom.icon} {dom.title}</h2>
                    <span className="chip bg-white/20">{total.toLocaleString("ar-EG")}</span>
                  </div>
                </div>
                <ul className="p-2">
                  {secs.map((s) => (
                    <li key={s.key}>
                      <Link href={`/portfolio/${s.key}`} className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-semibold text-royal-900 hover:bg-royal-50">
                        <span className="text-xl">{s.icon}</span>
                        <span className="flex-1">{s.title}</span>
                        <span className="text-xs text-slate-400">{(counts[s.key] ?? 0).toLocaleString("ar-EG")}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>

        {/* تصفية */}
        <div className="mt-12 flex flex-wrap items-center gap-2">
          <h2 className="me-4 font-display text-2xl font-extrabold text-royal-900">جميع الأنشطة</h2>
          <Link href="/portfolio" className={cn("chip px-4 py-2 text-sm", !selected ? "bg-royal-700 text-white" : "bg-white text-slate-700 ring-1 ring-slate-200")}>
            الكل ({all.length.toLocaleString("ar-EG")})
          </Link>
          {DOMAIN_ORDER.map((d) => (
            <Link
              key={d}
              href={`/portfolio?domain=${d}`}
              className={cn("chip px-4 py-2 text-sm", selected === d ? "bg-royal-700 text-white" : "bg-white text-slate-700 ring-1 ring-slate-200")}
            >
              {DOMAINS[d].icon} {DOMAINS[d].short}
            </Link>
          ))}
        </div>

        <div className="mt-6">
          {activities.length ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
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
