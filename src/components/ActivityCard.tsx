import Link from "next/link";
import { CalendarDays, Images, Play, Users } from "lucide-react";
import { DOMAINS, SECTION_MAP, type DomainKey, type SectionKey } from "@/lib/site";
import { formatDate } from "@/lib/utils";
import type { schema } from "@/db";
import CoverImage from "./CoverImage";
import { DOMAIN_TONE, SectionIcon } from "./icons";

type Activity = typeof schema.activities.$inferSelect;

export default function ActivityCard({ a }: { a: Activity }) {
  const domain = DOMAINS[a.domain as DomainKey];
  const tone = DOMAIN_TONE[a.domain as DomainKey] ?? DOMAIN_TONE.planning;
  const section = SECTION_MAP[a.section as SectionKey];
  const cover = a.imageUrls[0];
  return (
    <Link href={`/activities/${a.id}`} className="group flex flex-col">
      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-royal-50">
        {cover ? (
          <CoverImage src={cover} alt="" />
        ) : (
          <div className="grid h-full place-items-center text-royal-300">
            <SectionIcon k={a.section} className="h-16 w-16" />
          </div>
        )}
        <div className="absolute bottom-3 left-3 flex gap-1.5">
          {a.imageUrls.length > 1 && (
            <span className="chip bg-royal-950/80 text-white"><Images className="h-3.5 w-3.5" aria-label="صور" /> {a.imageUrls.length.toLocaleString("ar-EG")}</span>
          )}
          {a.videoUrls.length > 0 && (
            <span className="chip bg-royal-950/80 text-white"><Play className="h-3.5 w-3.5" aria-label="فيديو" /> {a.videoUrls.length.toLocaleString("ar-EG")}</span>
          )}
        </div>
      </div>
      <div className="mt-4 flex items-center gap-2 text-sm text-slate-600">
        <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${tone.bar}`} aria-hidden />
        <span className="line-clamp-1">{domain?.short}، {section?.title}</span>
      </div>
      <h3 className="mt-1.5 font-display text-lg font-medium leading-8 text-royal-900 decoration-gold-400 decoration-2 underline-offset-[6px] group-hover:underline">{a.title}</h3>
      <p className="mt-1.5 line-clamp-2 text-sm leading-7 text-slate-600">{a.description}</p>
      <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-slate-500">
        <span className="flex items-center gap-1.5"><CalendarDays className="h-4 w-4" aria-hidden /> {formatDate(a.activityDate)}</span>
        {a.participantsCount > 0 && (
          <span className="flex items-center gap-1.5"><Users className="h-4 w-4" aria-hidden /> {a.participantsCount.toLocaleString("ar-EG")} مشاركاً</span>
        )}
      </div>
    </Link>
  );
}
