"use client";

import Link from "next/link";
import { useState } from "react";
import { activitiesLabel, cn } from "@/lib/utils";
import type { DomainKey } from "@/lib/site";
import CoverImage from "./CoverImage";
import { DOMAIN_TONE, DomainIcon } from "./icons";

export type RingDomain = {
  key: DomainKey;
  title: string;
  count: number;
  activity: { id: number; title: string; image: string } | null;
};

const C = 250;
const R = 206;
const W = 58;

const pt = (deg: number) => {
  const a = (deg * Math.PI) / 180;
  return `${(C + R * Math.cos(a)).toFixed(2)} ${(C + R * Math.sin(a)).toFixed(2)}`;
};
const arc = (from: number, to: number) => `M ${pt(from)} A ${R} ${R} 0 ${to - from > 180 ? 1 : 0} 1 ${pt(to)}`;

/** ذراع كل مجال: يبدأ تحت الذراع السابق وينتهي فوق التالي، كالأيدي المتشابكة في الشعار */
const START = [-90, 0, 90, 180];
const SPAN = 100;

function Arm({ i, hex, headOnly = false }: { i: number; hex: string; headOnly?: boolean }) {
  const from = START[i];
  const to = from + SPAN;
  return (
    <>
      <path d={arc(to - 14, to)} stroke="#fff" strokeWidth={W + 14} strokeLinecap="round" fill="none" />
      <path d={arc(headOnly ? to - 40 : from, to)} stroke={hex} strokeWidth={W} strokeLinecap={headOnly ? "butt" : "round"} fill="none" />
      {headOnly && <path d={arc(to - 1, to)} stroke={hex} strokeWidth={W} strokeLinecap="round" fill="none" />}
    </>
  );
}

/** حلقة التعاون: أربعة مجالات متشابكة حول صورة حقيقية من آخر نشاط في المجال المختار */
export default function CooperationRing({ domains, initial }: { domains: RingDomain[]; initial: DomainKey }) {
  const [sel, setSel] = useState<DomainKey>(initial);
  const cur = domains.find((d) => d.key === sel) ?? domains[0];

  return (
    <div className="mx-auto w-full max-w-[520px]">
      <div className="relative aspect-square">
        {/* الصورة في قلب الحلقة */}
        <div className="absolute inset-[18.5%] overflow-hidden rounded-full bg-royal-50">
          {cur.activity ? (
            <CoverImage key={cur.activity.id} src={cur.activity.image} alt={cur.activity.title} eager />
          ) : (
            <div className="grid h-full place-items-center text-royal-300">
              <DomainIcon k={cur.key} className="h-20 w-20" />
            </div>
          )}
        </div>
        <svg viewBox="0 0 500 500" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
          {[3, 2, 1, 0].map((i) => (
            <g key={i} className="pointer-events-auto cursor-pointer" onClick={() => setSel(domains[i].key)}>
              <Arm i={i} hex={DOMAIN_TONE[domains[i].key].hex} />
            </g>
          ))}
          <g className="pointer-events-auto cursor-pointer" onClick={() => setSel(domains[3].key)}>
            <Arm i={3} hex={DOMAIN_TONE[domains[3].key].hex} headOnly />
          </g>
        </svg>
        {domains.map((d, i) => {
          const a = ((START[i] + SPAN / 2) * Math.PI) / 180;
          return (
            <span
              key={d.key}
              className={cn(
                "pointer-events-none absolute grid h-[9%] w-[9%] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full transition-colors",
                d.key === sel ? "bg-white text-royal-900" : d.key === "social" ? "text-royal-950" : "text-white",
              )}
              style={{ left: `${((C + R * Math.cos(a)) / 500) * 100}%`, top: `${((C + R * Math.sin(a)) / 500) * 100}%` }}
            >
              <DomainIcon k={d.key} className="h-5 w-5 sm:h-7 sm:w-7" />
            </span>
          );
        })}
      </div>

      <div className="mt-6 grid grid-cols-4 gap-1" role="group" aria-label="مجالات المبادرة">
        {domains.map((d) => (
          <button
            key={d.key}
            type="button"
            aria-pressed={d.key === sel}
            onClick={() => setSel(d.key)}
            className={cn("rounded-lg px-1 pb-2 pt-3 text-center text-sm font-semibold transition-colors", d.key === sel ? "bg-royal-50 text-royal-900" : "text-slate-600 hover:bg-royal-50")}
          >
            <span className={cn("mx-auto mb-2 block h-1 w-8 rounded-full", DOMAIN_TONE[d.key].bar)} />
            {d.title}
            <span className="block text-xs font-normal text-slate-500">{activitiesLabel(d.count)}</span>
          </button>
        ))}
      </div>
      <p className="mt-3 min-h-14 text-center text-sm leading-7 text-slate-600" aria-live="polite">
        {cur.activity ? (
          <Link href={`/activities/${cur.activity.id}`} className="font-medium text-royal-700 underline decoration-royal-200 underline-offset-4 hover:decoration-royal-700">
            {cur.activity.title}
          </Link>
        ) : (
          "لم يُوثَّق نشاط بالصور في هذا المجال بعد."
        )}
      </p>
    </div>
  );
}
