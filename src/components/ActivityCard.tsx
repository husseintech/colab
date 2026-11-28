import Link from "next/link";
import { DOMAINS, SECTION_MAP, type DomainKey, type SectionKey } from "@/lib/site";
import { formatDate, lines, toImageUrl } from "@/lib/utils";
import type { schema } from "@/db";

type Activity = typeof schema.activities.$inferSelect;

export default function ActivityCard({ a }: { a: Activity }) {
  const domain = DOMAINS[a.domain as DomainKey];
  const section = SECTION_MAP[a.section as SectionKey];
  const cover = a.imageUrls[0];
  const indicators = lines(a.indicators).slice(0, 3);
  return (
    <Link
      href={`/activities/${a.id}`}
      className="card group flex flex-col overflow-hidden transition hover:-translate-y-1 hover:shadow-xl"
    >
      <div className={`relative aspect-[16/10] overflow-hidden bg-gradient-to-br ${domain?.bg ?? "from-royal-600 to-royal-800"}`}>
        {cover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={toImageUrl(cover)}
            alt={a.title}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            loading="lazy"
            referrerPolicy="no-referrer"
          />
        ) : (
          <div className="bg-pattern grid h-full place-items-center text-6xl">{section?.icon ?? domain?.icon}</div>
        )}
        <div className="absolute right-3 top-3 flex gap-1.5">
          <span className="chip bg-white/90 text-royal-800">{domain?.icon} {domain?.short}</span>
        </div>
        <div className="absolute bottom-3 left-3 flex gap-1.5">
          {a.imageUrls.length > 0 && <span className="chip bg-black/60 text-white">🖼️ {a.imageUrls.length}</span>}
          {a.videoUrls.length > 0 && <span className="chip bg-black/60 text-white">🎬 {a.videoUrls.length}</span>}
        </div>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="mb-1 text-xs font-bold text-emerald-700">{section?.title}</div>
        <h3 className="font-display text-lg font-extrabold leading-snug text-royal-900 group-hover:text-royal-600">{a.title}</h3>
        <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-600">{a.description}</p>
        {indicators.length > 0 && (
          <ul className="mt-3 space-y-1 text-xs text-slate-600">
            {indicators.map((i, k) => (
              <li key={k} className="flex gap-1.5">
                <span className="text-emerald-600">✔</span>
                <span className="line-clamp-1">{i}</span>
              </li>
            ))}
          </ul>
        )}
        <div className="mt-auto flex items-center justify-between pt-4 text-xs text-slate-500">
          <span>📅 {formatDate(a.activityDate)}</span>
          {a.participantsCount > 0 && <span>👥 {a.participantsCount.toLocaleString("ar-EG")} مشاركاً</span>}
        </div>
      </div>
    </Link>
  );
}
