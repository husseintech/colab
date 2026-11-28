"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { DOMAINS, DOMAIN_ORDER, PLAN_STATUS, SECTION_MAP, type DomainKey, type SectionKey } from "@/lib/site";
import { cn, formatDate } from "@/lib/utils";

type Item = {
  id: number;
  domain: string;
  section: string;
  activity: string;
  objective: string;
  responsible: string;
  targetGroup: string;
  startDate: string | null;
  endDate: string | null;
  status: string;
  indicators: string;
};

export default function PlanTable({ items }: { items: Item[] }) {
  const [domain, setDomain] = useState<string>("");
  const [status, setStatus] = useState<string>("");
  const [q, setQ] = useState("");

  const filtered = useMemo(
    () =>
      items.filter(
        (i) =>
          (!domain || i.domain === domain) &&
          (!status || i.status === status) &&
          (!q || `${i.activity} ${i.objective} ${i.responsible} ${i.targetGroup}`.includes(q.trim())),
      ),
    [items, domain, status, q],
  );

  const done = items.filter((i) => i.status === "done").length;
  const progress = items.length ? Math.round((done / items.length) * 100) : 0;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-4">
        <div className="card p-5">
          <div className="text-sm text-slate-500">بنود الخطة</div>
          <div className="font-display text-3xl font-black text-royal-900">{items.length.toLocaleString("ar-EG")}</div>
        </div>
        {Object.entries(PLAN_STATUS).map(([k, v]) => (
          <div key={k} className="card p-5">
            <div className="text-sm text-slate-500">{v.label}</div>
            <div className="font-display text-3xl font-black text-royal-900">
              {items.filter((i) => i.status === k).length.toLocaleString("ar-EG")}
            </div>
          </div>
        ))}
      </div>

      <div className="card p-5">
        <div className="mb-2 flex justify-between text-sm font-bold">
          <span>نسبة الإنجاز الكلية</span>
          <span className="text-emerald-700">{progress.toLocaleString("ar-EG")}٪</span>
        </div>
        <div className="h-3 overflow-hidden rounded-full bg-slate-100">
          <div className="h-full rounded-full bg-gradient-to-l from-emerald-500 to-emerald-700 transition-all" style={{ width: `${progress}%` }} />
        </div>
      </div>

      <div className="card flex flex-wrap items-end gap-3 p-4">
        <div className="min-w-48 flex-1">
          <label className="label">بحث</label>
          <input className="input" placeholder="ابحث في الأنشطة أو المسؤولين..." value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <div>
          <label className="label">المجال</label>
          <select className="input" value={domain} onChange={(e) => setDomain(e.target.value)}>
            <option value="">جميع المجالات</option>
            {DOMAIN_ORDER.map((d) => (
              <option key={d} value={d}>{DOMAINS[d].title}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">الحالة</label>
          <select className="input" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">جميع الحالات</option>
            {Object.entries(PLAN_STATUS).map(([k, v]) => (
              <option key={k} value={k}>{v.label}</option>
            ))}
          </select>
        </div>
        {(domain || status || q) && (
          <button className="btn-ghost" onClick={() => { setDomain(""); setStatus(""); setQ(""); }}>مسح التصفية</button>
        )}
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full min-w-[900px] text-sm">
          <thead className="bg-royal-900 text-white">
            <tr>
              <th className="px-3 py-3 text-right">#</th>
              <th className="px-3 py-3 text-right">النشاط / الإجراء</th>
              <th className="px-3 py-3 text-right">المجال</th>
              <th className="px-3 py-3 text-right">الهدف</th>
              <th className="px-3 py-3 text-right">المسؤول</th>
              <th className="px-3 py-3 text-right">الفئة المستهدفة</th>
              <th className="px-3 py-3 text-right">الفترة الزمنية</th>
              <th className="px-3 py-3 text-right">مؤشرات الأداء</th>
              <th className="px-3 py-3 text-right">الحالة</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((i, n) => {
              const d = DOMAINS[i.domain as DomainKey];
              const s = SECTION_MAP[i.section as SectionKey];
              const st = PLAN_STATUS[i.status] ?? PLAN_STATUS.planned;
              return (
                <tr key={i.id} className="align-top hover:bg-royal-50/50">
                  <td className="px-3 py-3 font-bold text-slate-400">{(n + 1).toLocaleString("ar-EG")}</td>
                  <td className="px-3 py-3 font-bold text-royal-900">
                    {i.activity}
                    {s && (
                      <Link href={`/portfolio/${s.key}`} className="mt-1 block text-xs font-semibold text-emerald-700 hover:underline">
                        {s.icon} {s.title}
                      </Link>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-3 py-3">{d?.icon} {d?.short}</td>
                  <td className="px-3 py-3 text-slate-600">{i.objective}</td>
                  <td className="px-3 py-3">{i.responsible}</td>
                  <td className="px-3 py-3">{i.targetGroup}</td>
                  <td className="whitespace-nowrap px-3 py-3 text-xs">
                    {formatDate(i.startDate)}
                    {i.endDate && <><br />حتى {formatDate(i.endDate)}</>}
                  </td>
                  <td className="px-3 py-3 text-xs text-slate-600 whitespace-pre-line">{i.indicators}</td>
                  <td className="px-3 py-3"><span className={cn("chip", st.cls)}>{st.label}</span></td>
                </tr>
              );
            })}
            {!filtered.length && (
              <tr>
                <td colSpan={9} className="px-3 py-10 text-center text-slate-500">لا توجد بنود مطابقة.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
