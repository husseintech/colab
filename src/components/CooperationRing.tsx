"use client";

import Link from "next/link";
import { useState } from "react";
import { activitiesLabel, cn } from "@/lib/utils";
import type { DomainKey } from "@/lib/site";
import CoverImage from "./CoverImage";
import RingArms, { ringIconPos } from "./RingArms";
import { DOMAIN_TONE, DomainIcon } from "./icons";

export type RingDomain = {
  key: DomainKey;
  title: string;
  count: number;
  activity: { id: number; title: string; image: string } | null;
};

/** حلقة التعاون: أربعة مجالات متشابكة حول صورة حقيقية من آخر نشاط في المجال المختار */
export default function CooperationRing({ domains, initial }: { domains: RingDomain[]; initial: DomainKey }) {
  const [sel, setSel] = useState<DomainKey>(initial);
  const cur = domains.find((d) => d.key === sel) ?? domains[0];

  return (
    <div className="mx-auto w-full max-w-[520px]">
      <div className="relative aspect-square">
        {/* الصورة في قلب الحلقة */}
        <div className="ring-photo absolute inset-[18.5%] overflow-hidden rounded-full bg-royal-50">
          {cur.activity ? (
            <CoverImage key={cur.activity.id} src={cur.activity.image} alt={cur.activity.title} eager />
          ) : (
            <div className="grid h-full place-items-center text-royal-300">
              <DomainIcon k={cur.key} className="h-20 w-20" />
            </div>
          )}
        </div>
        <RingArms domains={domains.map((d) => d.key)} onSelect={setSel} />
        {domains.map((d, i) => (
            <span
              key={d.key}
              className={cn(
                "ring-late pointer-events-none absolute grid h-[9%] w-[9%] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full transition-colors",
                d.key === sel ? "bg-white text-royal-900" : d.key === "social" ? "text-royal-950" : "text-white",
              )}
              style={ringIconPos(i)}
            >
              <DomainIcon k={d.key} className="h-5 w-5 sm:h-7 sm:w-7" />
            </span>
        ))}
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
