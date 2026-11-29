/* eslint-disable @next/next/no-img-element */
import type { schema } from "@/db";
import { DOMAINS, SECTION_MAP, SITE, type DomainKey, type SectionKey } from "@/lib/site";
import { formatDate, lines } from "@/lib/utils";
import { printImg } from "@/lib/print";
import { DOC_KINDS } from "@/lib/documents";
import OfficialHeader from "./OfficialHeader";
import { DOMAIN_HEX, reportNo } from "./theme";

type Activity = typeof schema.activities.$inferSelect;
type Doc = typeof schema.documents.$inferSelect;

const GRID: Record<number, { cols: string; h: string }> = {
  1: { cols: "grid-cols-1", h: "h-[60mm]" },
  2: { cols: "grid-cols-2", h: "h-[46mm]" },
  3: { cols: "grid-cols-3", h: "h-[36mm]" },
  4: { cols: "grid-cols-2", h: "h-[36mm]" },
  5: { cols: "grid-cols-3", h: "h-[32mm]" },
  6: { cols: "grid-cols-3", h: "h-[32mm]" },
};

/**
 * صفحة A4 لنشاط واحد.
 * variant="report": تقرير رسمي بالترويسة والتواقيع.
 * variant="magazine": صفحة مجلة ملونة حسب المجال.
 * رمز QR في أسفل الصفحة يقود إلى صفحة النشاط على المنصة (الفيديو والصور كاملة).
 */
export default function ActivitySheet({
  a,
  qr,
  url,
  maxImages = 4,
  docs = [],
  variant = "report",
  pageLabel,
}: {
  a: Activity;
  qr: string;
  url: string;
  maxImages?: number;
  docs?: Doc[];
  variant?: "report" | "magazine";
  pageLabel?: string;
}) {
  const domain = DOMAINS[a.domain as DomainKey];
  const section = SECTION_MAP[a.section as SectionKey];
  const color = DOMAIN_HEX[a.domain as DomainKey] ?? DOMAIN_HEX.planning;
  const indicators = lines(a.indicators);
  const imgs = a.imageUrls.slice(0, Math.max(0, maxImages));
  const grid = GRID[Math.min(imgs.length, 6)] ?? GRID[4];
  const moreImages = a.imageUrls.length - imgs.length;
  const mag = variant === "magazine";

  return (
    <section className="sheet">
      {mag ? (
        <div className="relative px-[14mm] pb-[6mm] pt-[11mm] text-white" style={{ background: `linear-gradient(135deg, ${color.dark}, ${color.main})` }}>
          <div className="absolute inset-0 opacity-15" style={{ backgroundImage: "radial-gradient(circle at 20% 30%, #fff 1.5px, transparent 1.5px)", backgroundSize: "16px 16px" }} />
          <div className="relative flex items-center justify-between text-[11px] font-bold">
            <span className="rounded-full bg-white/20 px-3 py-1">
              {domain?.icon} {domain?.title}
            </span>
            <span className="rounded-full bg-white/20 px-3 py-1">
              {section ? `البرنامج ${section.num}: ${section.title}` : ""}
            </span>
          </div>
          <h2 className="relative mt-4 font-display text-[26px] font-black leading-snug">{a.title}</h2>
          <div className="relative mt-3 flex flex-wrap gap-2 text-[11px] font-bold">
            <span className="rounded-full bg-white px-3 py-1" style={{ color: color.dark }}>📅 {formatDate(a.activityDate)}</span>
            {a.participantsCount > 0 && (
              <span className="rounded-full bg-white px-3 py-1" style={{ color: color.dark }}>👥 {a.participantsCount.toLocaleString("ar-EG")} مشاركاً</span>
            )}
            {a.videoUrls.length > 0 && <span className="rounded-full bg-white px-3 py-1" style={{ color: color.dark }}>🎬 {a.videoUrls.length.toLocaleString("ar-EG")} فيديو على المنصة</span>}
          </div>
        </div>
      ) : (
        <>
          <OfficialHeader />
          <div className="px-[14mm] pt-[4mm]">
            <div className="flex items-center justify-between rounded-xl px-5 py-2.5 text-white" style={{ background: `linear-gradient(135deg, ${color.dark}, ${color.main})` }}>
              <div>
                <div className="text-[11px] font-bold opacity-85">تقرير توثيق نشاط — مبادرة «{SITE.name}»</div>
                <h2 className="font-display text-[20px] font-black leading-snug">{a.title}</h2>
              </div>
              <div className="shrink-0 text-left text-[10px] font-bold opacity-90" dir="ltr">{reportNo(a.id, a.activityDate)}</div>
            </div>
            <table className="mt-2.5 w-full border-collapse text-[11.5px]">
              <tbody>
                <tr>
                  <th className="w-[22%] border border-slate-300 bg-slate-50 p-1.5 text-right">المجال</th>
                  <td className="border border-slate-300 p-1.5">{domain?.title}</td>
                  <th className="w-[22%] border border-slate-300 bg-slate-50 p-1.5 text-right">البرنامج</th>
                  <td className="border border-slate-300 p-1.5">{section ? `${section.num}. ${section.title}` : "—"}</td>
                </tr>
                <tr>
                  <th className="border border-slate-300 bg-slate-50 p-1.5 text-right">تاريخ التنفيذ</th>
                  <td className="border border-slate-300 p-1.5">{formatDate(a.activityDate)}</td>
                  <th className="border border-slate-300 bg-slate-50 p-1.5 text-right">عدد المشاركين</th>
                  <td className="border border-slate-300 p-1.5">{a.participantsCount ? a.participantsCount.toLocaleString("ar-EG") : "—"}</td>
                </tr>
                <tr>
                  <th className="border border-slate-300 bg-slate-50 p-1.5 text-right">الوسائط على المنصة</th>
                  <td className="border border-slate-300 p-1.5" colSpan={3}>
                    {a.imageUrls.length.toLocaleString("ar-EG")} صورة · {a.videoUrls.length.toLocaleString("ar-EG")} فيديو
                    {docs.length > 0 && ` · ${docs.length.toLocaleString("ar-EG")} ملف مرفق`}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </>
      )}

      <div className="flex-1 space-y-3 px-[14mm] pt-[4mm] text-[12px] leading-[1.85] text-slate-800">
        {a.description && (
          <div>
            <h3 className="mb-1 font-display text-[14px] font-extrabold" style={{ color: color.dark }}>📝 وصف النشاط</h3>
            <p className="whitespace-pre-line text-justify">{a.description}</p>
          </div>
        )}

        {indicators.length > 0 && (
          <div className="avoid-break rounded-xl p-3" style={{ background: color.soft }}>
            <h3 className="mb-1 font-display text-[14px] font-extrabold" style={{ color: color.dark }}>✅ مؤشرات الإنجاز</h3>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-0.5">
              {indicators.map((i, k) => (
                <li key={k} className="flex gap-1.5">
                  <span style={{ color: color.main }}>✔</span>
                  <span>{i}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {imgs.length > 0 && (
          <div className="avoid-break">
            <h3 className="mb-1.5 font-display text-[14px] font-extrabold" style={{ color: color.dark }}>📷 من صور النشاط</h3>
            <div className={`grid gap-2 ${grid.cols}`}>
              {imgs.map((src, i) => (
                <img
                  key={i}
                  src={printImg(src)}
                  alt=""
                  className={`${grid.h} w-full rounded-lg object-cover ring-1 ring-slate-200`}
                  referrerPolicy="no-referrer"
                />
              ))}
            </div>
            {moreImages > 0 && (
              <p className="mt-1 text-[10.5px] text-slate-500">و{moreImages.toLocaleString("ar-EG")} صورة أخرى متاحة عبر رمز QR.</p>
            )}
          </div>
        )}

        {docs.length > 0 && (
          <div className="avoid-break">
            <h3 className="mb-1 font-display text-[14px] font-extrabold" style={{ color: color.dark }}>📎 ملفات مرفقة على المنصة</h3>
            <ul className="list-inside list-disc text-[11.5px]">
              {docs.map((d) => (
                <li key={d.id}>
                  {d.title} <span className="text-slate-500">({DOC_KINDS[d.kind]?.label ?? "ملف"})</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* أسفل الصفحة: رمز QR + التواقيع */}
      <div className="avoid-break mt-3 px-[14mm] pb-[7mm]">
        <div className="flex items-stretch gap-4 rounded-2xl border-2 p-3" style={{ borderColor: color.main }}>
          <div className="qr-svg h-[24mm] w-[24mm] shrink-0" dangerouslySetInnerHTML={{ __html: qr }} />
          <div className="flex min-w-0 flex-1 flex-col justify-center">
            <div className="font-display text-[14px] font-black" style={{ color: color.dark }}>امسح الرمز لمشاهدة النشاط كاملاً</div>
            <div className="text-[11px] leading-6 text-slate-600">
              الفيديوهات والصور بجودتها الكاملة ومؤشرات الإنجاز متاحة على منصة المبادرة.
            </div>
            <div dir="ltr" className="mt-0.5 truncate text-left text-[9.5px] text-slate-400">{url}</div>
          </div>
          {!mag && (
            <div className="grid shrink-0 grid-cols-2 gap-3 text-center text-[10.5px] font-bold text-slate-700">
              <div className="flex w-[30mm] flex-col justify-between">
                <span>منسق المبادرة</span>
                <span className="border-t border-dashed border-slate-400 pt-1 text-slate-400">التوقيع</span>
              </div>
              <div className="flex w-[30mm] flex-col justify-between">
                <span>
                  {SITE.principalTitle}
                  <br />
                  {SITE.principal}
                </span>
                <span className="border-t border-dashed border-slate-400 pt-1 text-slate-400">التوقيع والختم</span>
              </div>
            </div>
          )}
        </div>
        <div className="mt-2 flex justify-between text-[9.5px] text-slate-400">
          <span>{SITE.school} — مبادرة «{SITE.name}» {SITE.year}</span>
          <span>{pageLabel}</span>
        </div>
      </div>
    </section>
  );
}
