import { SITE } from "@/lib/site";

/** الترويسة الرسمية: العربية يميناً، الإنجليزية يساراً، والشعار في الوسط */
export default function OfficialHeader({ subtitle }: { subtitle?: string }) {
  return (
    <div className="px-[14mm] pt-[8mm]">
      <div className="flex items-center justify-between gap-4">
        <div className="text-right text-[11px] font-bold leading-[1.7] text-royal-950">
          <div>دولة فلسطين</div>
          <div>{SITE.ministry}</div>
          <div>{SITE.directorate}</div>
          <div>{SITE.school}</div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/logo-256.webp" alt="" className="h-[21mm] w-[21mm] rounded-full" />
        <div dir="ltr" className="text-left text-[10px] font-bold leading-[1.8] text-royal-950" style={{ fontFamily: "Arial, sans-serif" }}>
          <div>State of Palestine</div>
          <div>Ministry of Education &amp; Higher Education</div>
          <div>Directorate of Education – Yatta</div>
          <div>Al-Mansour Basic Boys School</div>
        </div>
      </div>
      <div className="mt-2 h-[3px] rounded-full bg-gradient-to-l from-royal-800 via-gold-400 to-emerald-600" />
      {subtitle && <div className="mt-2 text-center text-[11px] font-bold text-slate-500">{subtitle}</div>}
    </div>
  );
}
