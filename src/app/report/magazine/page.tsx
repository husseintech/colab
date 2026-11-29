/* eslint-disable @next/next/no-img-element */
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { getAdmin } from "@/lib/auth";
import { getActivitiesForPrint, getDocuments, getPlan, getPlanProgress, getSettings, getStats } from "@/lib/queries";
import { DOMAINS, DOMAIN_ORDER, PLAN_STATUS, SECTIONS, SITE, type DomainKey } from "@/lib/site";
import { formatDate, lines } from "@/lib/utils";
import { printImg, qrSvg, siteOrigin } from "@/lib/print";
import { DOC_KINDS, DOC_TYPE_ICON, docType } from "@/lib/documents";
import ActivitySheet from "@/components/print/ActivitySheet";
import PdfPages from "@/components/print/PdfPages";
import PrintToolbar from "@/components/print/PrintToolbar";
import { DOMAIN_HEX } from "@/components/print/theme";
import type { schema } from "@/db";

export const dynamic = "force-dynamic";
export const maxDuration = 60;
export const metadata: Metadata = { title: "مجلة الإنجاز", robots: { index: false } };

type Doc = typeof schema.documents.$inferSelect;
type Props = { searchParams: Promise<Record<string, string | undefined>> };

const ORDINAL = ["الأول", "الثاني", "الثالث", "الرابع"];
const STAR =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='90' height='90' viewBox='0 0 90 90'%3E%3Cg fill='none' stroke='%23dfae33' stroke-opacity='0.16' stroke-width='1.2'%3E%3Cpath d='M45 5 L56 34 L85 45 L56 56 L45 85 L34 56 L5 45 L34 34 Z'/%3E%3Ccircle cx='45' cy='45' r='14'/%3E%3C/g%3E%3C/svg%3E\")";

function PageHead({ title, icon, color = "#1c2a64" }: { title: string; icon: string; color?: string }) {
  return (
    <div className="flex items-center justify-between border-b-2 pb-3" style={{ borderColor: color }}>
      <h2 className="font-display text-[26px] font-black" style={{ color }}>
        {icon} {title}
      </h2>
      <img src="/brand/logo-256.webp" alt="" className="h-[16mm] w-[16mm] rounded-full" />
    </div>
  );
}

function Foot() {
  return (
    <div className="mt-auto flex justify-between px-[14mm] pb-[8mm] pt-4 text-[9.5px] text-slate-400">
      <span>{SITE.school} — مبادرة «{SITE.name}»</span>
      <span>{SITE.year}</span>
    </div>
  );
}

async function DocBlock({ d, label }: { d: Doc; label: string }) {
  const t = docType(d.mimeType, d.url);
  if (t === "pdf") return <PdfPages src={`/api/documents/${d.id}/file`} title={d.title} label={label} />;
  if (t === "image")
    return (
      <section className="sheet sheet-fixed p-[10mm]">
        <div className="mb-3 text-center font-display text-[16px] font-black text-royal-900">{d.title}</div>
        <div className="flex min-h-0 flex-1 items-center justify-center">
          <img src={printImg(d.url, 1920)} alt={d.title} className="max-h-[255mm] max-w-full object-contain" referrerPolicy="no-referrer" />
        </div>
        {d.description && <p className="mt-2 text-center text-[11px] text-slate-500">{d.description}</p>}
      </section>
    );
  const qr = await qrSvg(d.url);
  return (
    <section className="sheet sheet-fixed items-center justify-center p-[20mm] text-center">
      <div className="text-6xl">{DOC_TYPE_ICON[t]}</div>
      <div className="mt-2 text-sm font-bold text-emerald-700">{DOC_KINDS[d.kind]?.label ?? "ملف"}</div>
      <h3 className="mt-1 font-display text-[24px] font-black text-royal-900">{d.title}</h3>
      {d.description && <p className="mt-3 max-w-[140mm] text-[13px] leading-7 text-slate-600">{d.description}</p>}
      <div className="qr-svg mt-8 h-[50mm] w-[50mm]" dangerouslySetInnerHTML={{ __html: qr }} />
      <p className="mt-3 text-[12px] text-slate-500">امسح الرمز لفتح الملف كاملاً</p>
    </section>
  );
}

export default async function MagazinePage({ searchParams }: Props) {
  if (!(await getAdmin())) redirect("/admin/login");
  const sp = await searchParams;
  const maxImages = Math.min(6, Math.max(0, parseInt(sp.images ?? "4", 10) || 0));
  const showStats = sp.stats !== "0";
  const showPlanTable = sp.planTable !== "0";
  const showAppendix = sp.appendix !== "0";
  const pickSections = (sp.sections ?? "").split(",").filter(Boolean);

  const [settings, allActs, docs, plan, stats, progress, origin] = await Promise.all([
    getSettings(),
    getActivitiesForPrint(),
    getDocuments(),
    getPlan(),
    getStats(),
    getPlanProgress(),
    siteOrigin(),
  ]);

  const secOrder = Object.fromEntries(SECTIONS.map((s, i) => [s.key, i]));
  const acts = allActs
    .filter((a) => !pickSections.length || pickSections.includes(a.section))
    .sort((x, y) => (secOrder[x.section] ?? 99) - (secOrder[y.section] ?? 99) || (x.activityDate ?? "").localeCompare(y.activityDate ?? "") || x.id - y.id);

  const actQr = new Map<number, { url: string; qr: string }>();
  await Promise.all(
    acts.map(async (a) => {
      const url = `${origin}/activities/${a.id}`;
      actQr.set(a.id, { url, qr: await qrSvg(url) });
    }),
  );
  const [homeQr, galleryQr] = await Promise.all([qrSvg(origin, "#121a3d"), qrSvg(`${origin}/gallery`, "#121a3d")]);

  const planDocs = docs.filter((d) => d.placement === "after_intro");
  const actDocs = (id: number) => docs.filter((d) => d.activityId === id && d.placement === "activity");
  const appendix = showAppendix ? docs.filter((d) => d.placement === "appendix") : [];

  const nImages = acts.reduce((s, a) => s + a.imageUrls.length, 0);
  const nVideos = acts.reduce((s, a) => s + a.videoUrls.length, 0);
  const participants = acts.reduce((s, a) => s + a.participantsCount, 0);
  const planPct = progress.total ? Math.round((progress.done / progress.total) * 100) : 0;
  const domainsUsed = DOMAIN_ORDER.filter((d) => acts.some((a) => a.domain === d));
  const goals = lines(settings.goals);
  let actNo = 0;

  return (
    <div className="print-root">
      <PrintToolbar
        title={`${settings.magazine_title} — ${acts.length.toLocaleString("ar-EG")} نشاطاً`}
        back="/admin/magazine"
        hint="عند الطباعة: الحجم A4، الهوامش «بلا»، وفعّل «رسومات الخلفية». اختر «حفظ بتنسيق PDF» للحصول على ملف المجلة."
      />

      {/* ============ الغلاف ============ */}
      <section className="sheet sheet-fixed text-white" style={{ background: "linear-gradient(160deg, #121a3d 0%, #1f2f80 55%, #23369f 100%)" }}>
        <div className="absolute inset-0" style={{ backgroundImage: STAR, backgroundSize: "90px 90px" }} />
        <div className="absolute inset-[7mm] rounded-[6mm] border-2 border-gold-400/60" />
        <div className="absolute inset-[9mm] rounded-[5mm] border border-gold-400/30" />
        <div className="relative flex flex-1 flex-col items-center px-[18mm] pt-[18mm] text-center">
          <div className="text-[12px] font-bold leading-6 text-gold-200">
            دولة فلسطين · {SITE.ministry}
            <br />
            {SITE.directorate}
          </div>
          <div className="mt-[12mm] rounded-full bg-gradient-to-br from-gold-200 via-gold-400 to-gold-600 p-[2.5mm] shadow-2xl">
            <img src="/brand/logo.webp" alt="" className="h-[82mm] w-[82mm] rounded-full bg-white" />
          </div>
          <div className="mt-[11mm] rounded-full bg-gold-400 px-5 py-1 text-[13px] font-black text-royal-950">برنامج تعزيز القيم في المدارس</div>
          <h1 className="mt-5 font-display text-[40px] font-black leading-[1.25] drop-shadow">{settings.magazine_title}</h1>
          <p className="mt-4 max-w-[150mm] text-[14px] leading-8 text-royal-100">{settings.magazine_subtitle}</p>
        </div>
        <div className="relative px-[18mm] pb-[18mm]">
          <div className="grid grid-cols-4 gap-3 text-center">
            {[
              { v: acts.length, l: "نشاطاً موثقاً" },
              { v: participants, l: "مشاركاً" },
              { v: nImages, l: "صورة" },
              { v: nVideos, l: "فيديو" },
            ].map((t) => (
              <div key={t.l} className="rounded-2xl bg-white/10 py-3 ring-1 ring-white/20">
                <div className="font-display text-[26px] font-black text-gold-300">{t.v.toLocaleString("ar-EG")}</div>
                <div className="text-[11px] text-white/80">{t.l}</div>
              </div>
            ))}
          </div>
          <div className="mt-6 flex items-end justify-between">
            <div>
              <div className="font-display text-[20px] font-black">{SITE.school}</div>
              <div className="text-[12px] text-royal-200">{SITE.principalTitle}: {SITE.principal}</div>
            </div>
            <div className="rounded-xl bg-emerald-600 px-4 py-2 text-center">
              <div className="text-[10px] text-emerald-100">العام الدراسي</div>
              <div className="font-display text-[20px] font-black">{SITE.year}</div>
            </div>
          </div>
        </div>
      </section>

      {/* ============ كلمة المدير + النبذة + الأهداف ============ */}
      <section className="sheet">
        <div className="px-[16mm] pt-[14mm]">
          <PageHead title="كلمة مدير المدرسة" icon="🖋️" />
          <div className="mt-5 space-y-3 font-naskh text-[15px] leading-[2.1] text-slate-800">
            {lines(settings.magazine_intro).map((p, i) => (
              <p key={i} className={i === 0 && p.includes("بسم الله") ? "text-center font-bold text-royal-900" : "text-justify"}>
                {p}
              </p>
            ))}
          </div>
          <div className="mt-4 text-left">
            <div className="inline-block text-center">
              <div className="text-[12px] text-slate-500">{SITE.principalTitle}</div>
              <div className="font-ruqaa text-[22px] font-bold text-royal-900">{SITE.principal}</div>
            </div>
          </div>

          <h3 className="mt-6 font-display text-[18px] font-black text-emerald-700">🤝 نبذة عن المبادرة</h3>
          <p className="mt-2 text-justify text-[13px] leading-8 text-slate-700">{settings.intro_text}</p>

          {goals.length > 0 && (
            <>
              <h3 className="mt-5 font-display text-[18px] font-black text-gold-700">🎯 أهداف المبادرة</h3>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {goals.map((g, i) => (
                  <div key={i} className="flex gap-2 rounded-xl bg-gold-50 p-2.5 text-[12px] leading-6 text-slate-800 ring-1 ring-gold-200">
                    <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-gold-400 text-[11px] font-black text-royal-950">
                      {(i + 1).toLocaleString("ar-EG")}
                    </span>
                    <span>{g}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
        <Foot />
      </section>

      {/* ============ المحتويات ============ */}
      <section className="sheet">
        <div className="px-[16mm] pt-[14mm]">
          <PageHead title="محتويات المجلة" icon="📑" />
          <ol className="mt-5 space-y-1 text-[13px] font-bold text-slate-700">
            <li>• كلمة مدير المدرسة ونبذة عن المبادرة وأهدافها</li>
            {showStats && <li>• الإنجاز بالأرقام</li>}
            {(planDocs.length > 0 || (showPlanTable && plan.length > 0)) && <li>• الخطة الإجرائية للمبادرة</li>}
          </ol>
          <div className="mt-4 space-y-4">
            {(() => {
              let n = 0;
              return domainsUsed.map((d, di) => {
                const c = DOMAIN_HEX[d];
                return (
                  <div key={d} className="avoid-break rounded-2xl p-4" style={{ background: c.soft }}>
                    <div className="font-display text-[16px] font-black" style={{ color: c.dark }}>
                      المجال {ORDINAL[di] ?? ""}: {DOMAINS[d].icon} {DOMAINS[d].title}
                    </div>
                    {SECTIONS.filter((s) => s.domain === d && acts.some((a) => a.section === s.key)).map((s) => (
                      <div key={s.key} className="mt-2">
                        <div className="text-[12.5px] font-extrabold" style={{ color: c.main }}>
                          {s.icon} البرنامج {s.num.toLocaleString("ar-EG")}: {s.title}
                        </div>
                        <ul className="mt-1 grid grid-cols-2 gap-x-4 text-[11.5px] leading-6 text-slate-700">
                          {acts
                            .filter((a) => a.section === s.key)
                            .map((a) => (
                              <li key={a.id} className="truncate">
                                {(++n).toLocaleString("ar-EG")}. {a.title}
                              </li>
                            ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                );
              });
            })()}
          </div>
          {appendix.length > 0 && <div className="mt-4 text-[13px] font-bold text-slate-700">• الملاحق ({appendix.length.toLocaleString("ar-EG")} ملف)</div>}
        </div>
        <Foot />
      </section>

      {/* ============ الإنجاز بالأرقام ============ */}
      {showStats && (
        <section className="sheet sheet-fixed">
          <div className="px-[16mm] pt-[14mm]">
            <PageHead title="الإنجاز بالأرقام" icon="📊" />
            <div className="mt-6 grid grid-cols-3 gap-4">
              {[
                { v: acts.length, l: "نشاطاً موثقاً", i: "🗂️", c: "#2a43c4" },
                { v: participants, l: "مشاركاً في الأنشطة", i: "👥", c: "#059669" },
                { v: nImages, l: "صورة موثقة", i: "🖼️", c: "#c9921f" },
                { v: nVideos, l: "فيديو على المنصة", i: "🎬", c: "#0d9488" },
                { v: stats.peerSessions, l: "جلسة أقران العطاء", i: "🎓", c: "#2a43c4" },
                { v: stats.volunteers, l: "متطوعاً في الفريق", i: "🫒", c: "#059669" },
                { v: stats.certificates, l: "شهادة تقدير", i: "📜", c: "#c9921f" },
                { v: stats.gamePlayers, l: "طالباً في الألعاب التعليمية", i: "🎮", c: "#0d9488" },
                { v: planPct, l: "٪ من بنود الخطة منجزة", i: "✅", c: "#2a43c4" },
              ].map((t) => (
                <div key={t.l} className="rounded-2xl p-4 text-center ring-1 ring-slate-200" style={{ borderTop: `5px solid ${t.c}` }}>
                  <div className="text-[26px]">{t.i}</div>
                  <div className="font-display text-[34px] font-black" style={{ color: t.c }}>
                    {Number(t.v).toLocaleString("ar-EG")}
                  </div>
                  <div className="text-[11.5px] font-bold text-slate-600">{t.l}</div>
                </div>
              ))}
            </div>

            <h3 className="mt-8 font-display text-[17px] font-black text-royal-900">توزيع الأنشطة على البرامج</h3>
            <div className="mt-3 space-y-2">
              {(() => {
                const per = SECTIONS.map((s) => ({ s, n: acts.filter((a) => a.section === s.key).length }));
                const max = Math.max(1, ...per.map((p) => p.n));
                return per.map(({ s, n }) => {
                  const c = DOMAIN_HEX[s.domain];
                  return (
                    <div key={s.key} className="flex items-center gap-3 text-[11.5px]">
                      <span className="w-[62mm] truncate font-bold text-slate-700">
                        {s.icon} {s.title}
                      </span>
                      <div className="h-4 flex-1 overflow-hidden rounded-full bg-slate-100">
                        <div className="h-full rounded-full" style={{ width: `${(n / max) * 100}%`, background: c.main }} />
                      </div>
                      <b className="w-8 text-left" style={{ color: c.dark }}>
                        {n.toLocaleString("ar-EG")}
                      </b>
                    </div>
                  );
                });
              })()}
            </div>
            {progress.total > 0 && (
              <div className="mt-8 rounded-2xl bg-royal-50 p-4">
                <div className="flex justify-between text-[12px] font-bold text-royal-900">
                  <span>تقدم تنفيذ الخطة الإجرائية</span>
                  <span>
                    منجز {progress.done.toLocaleString("ar-EG")} · قيد التنفيذ {progress.inProgress.toLocaleString("ar-EG")} · مخطط {progress.planned.toLocaleString("ar-EG")}
                  </span>
                </div>
                <div className="mt-2 flex h-5 overflow-hidden rounded-full bg-white">
                  <div style={{ width: `${(progress.done / progress.total) * 100}%` }} className="bg-emerald-600" />
                  <div style={{ width: `${(progress.inProgress / progress.total) * 100}%` }} className="bg-gold-400" />
                </div>
              </div>
            )}
          </div>
          <Foot />
        </section>
      )}

      {/* ============ ملف الخطة المرفوع ============ */}
      {planDocs.map((d) => (
        <DocBlock key={d.id} d={d} label={d.title} />
      ))}

      {/* ============ جدول الخطة من المنصة ============ */}
      {showPlanTable && plan.length > 0 && (
        <section className="sheet">
          <div className="px-[12mm] pt-[12mm]">
            <PageHead title="الخطة الإجرائية الزمنية" icon="🗓️" />
            <table className="mt-4 w-full border-collapse text-[10.5px] leading-5">
              <thead>
                <tr className="bg-royal-800 text-white">
                  <th className="border border-royal-800 p-1.5">م</th>
                  <th className="border border-royal-800 p-1.5 text-right">النشاط / الإجراء</th>
                  <th className="border border-royal-800 p-1.5">المجال</th>
                  <th className="border border-royal-800 p-1.5">المسؤول</th>
                  <th className="border border-royal-800 p-1.5">الفترة</th>
                  <th className="border border-royal-800 p-1.5">الحالة</th>
                </tr>
              </thead>
              <tbody>
                {plan.map((p, i) => (
                  <tr key={p.id} className="avoid-break odd:bg-slate-50">
                    <td className="border border-slate-300 p-1.5 text-center">{(i + 1).toLocaleString("ar-EG")}</td>
                    <td className="border border-slate-300 p-1.5">
                      <b>{p.activity}</b>
                      {p.objective && <div className="text-slate-500">{p.objective}</div>}
                    </td>
                    <td className="border border-slate-300 p-1.5 text-center">{DOMAINS[p.domain as DomainKey]?.short ?? "—"}</td>
                    <td className="border border-slate-300 p-1.5 text-center">{p.responsible || "—"}</td>
                    <td className="whitespace-nowrap border border-slate-300 p-1.5 text-center">
                      {formatDate(p.startDate)}
                      {p.endDate && p.endDate !== p.startDate ? <><br />{formatDate(p.endDate)}</> : null}
                    </td>
                    <td className="border border-slate-300 p-1.5 text-center font-bold">{PLAN_STATUS[p.status]?.label ?? p.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Foot />
        </section>
      )}

      {/* ============ المجالات والأنشطة ============ */}
      {domainsUsed.map((d, di) => {
        const c = DOMAIN_HEX[d];
        const dActs = acts.filter((a) => a.domain === d);
        const secs = SECTIONS.filter((s) => s.domain === d);
        return (
          <div key={d}>
            <section className="sheet sheet-fixed justify-center text-white" style={{ background: `linear-gradient(150deg, ${c.dark}, ${c.main})` }}>
              <div className="absolute inset-0" style={{ backgroundImage: STAR, backgroundSize: "90px 90px", opacity: 0.8 }} />
              <div className="relative px-[22mm]">
                <div className="text-[14px] font-bold opacity-80">المجال {ORDINAL[di] ?? ""}</div>
                <div className="mt-3 text-[70px] leading-none">{DOMAINS[d].icon}</div>
                <h2 className="mt-4 font-display text-[44px] font-black leading-tight">{DOMAINS[d].title}</h2>
                <p className="mt-4 max-w-[150mm] text-[15px] leading-8 opacity-90">{DOMAINS[d].desc}</p>
                <div className="mt-10 space-y-3">
                  {secs.map((s) => (
                    <div key={s.key} className="flex items-center justify-between rounded-2xl px-5 py-3 ring-1 ring-white/25" style={{ background: "rgb(255 255 255 / 0.12)" }}>
                      <span className="text-[15px] font-bold">
                        {s.icon} البرنامج {s.num.toLocaleString("ar-EG")}: {s.title}
                      </span>
                      <span className="rounded-full bg-white px-3 py-0.5 text-[12px] font-black" style={{ color: c.dark }}>
                        {dActs.filter((a) => a.section === s.key).length.toLocaleString("ar-EG")} نشاط
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </section>
            {dActs.map((a) => {
              const q = actQr.get(a.id)!;
              const ad = actDocs(a.id);
              actNo++;
              return (
                <div key={a.id}>
                  <ActivitySheet
                    a={a}
                    qr={q.qr}
                    url={q.url}
                    maxImages={maxImages}
                    docs={ad}
                    variant="magazine"
                    pageLabel={`النشاط ${actNo.toLocaleString("ar-EG")} من ${acts.length.toLocaleString("ar-EG")}`}
                  />
                  {ad
                    .filter((x) => ["pdf", "image"].includes(docType(x.mimeType, x.url)))
                    .map((x) => (
                      <DocBlock key={x.id} d={x} label={`${a.title} — ${x.title}`} />
                    ))}
                </div>
              );
            })}
          </div>
        );
      })}

      {!acts.length && (
        <section className="sheet sheet-fixed items-center justify-center text-center">
          <div className="text-5xl">🗂️</div>
          <p className="mt-3 font-display text-xl font-black text-royal-900">لا توجد أنشطة منشورة بعد</p>
          <p className="mt-1 text-sm text-slate-500">وثّق الأنشطة من لوحة الإدارة لتظهر هنا تلقائياً.</p>
        </section>
      )}

      {/* ============ الملاحق ============ */}
      {appendix.length > 0 && (
        <>
          <section className="sheet sheet-fixed items-center justify-center text-center text-white" style={{ background: "linear-gradient(150deg, #5f3919, #c9921f)" }}>
            <div className="absolute inset-0" style={{ backgroundImage: STAR, backgroundSize: "90px 90px" }} />
            <div className="relative">
              <div className="text-[70px]">📎</div>
              <h2 className="mt-3 font-display text-[46px] font-black">الملاحق</h2>
              <ul className="mt-8 space-y-2 text-[15px] font-bold">
                {appendix.map((d, i) => (
                  <li key={d.id}>
                    {(i + 1).toLocaleString("ar-EG")}. {d.title}
                  </li>
                ))}
              </ul>
            </div>
          </section>
          {appendix.map((d, i) => (
            <DocBlock key={d.id} d={d} label={`ملحق ${(i + 1).toLocaleString("ar-EG")}: ${d.title}`} />
          ))}
        </>
      )}

      {/* ============ الغلاف الخلفي ============ */}
      <section className="sheet sheet-fixed items-center justify-center text-center text-white" style={{ background: "linear-gradient(200deg, #121a3d 0%, #1f2f80 60%, #065f46 100%)" }}>
        <div className="absolute inset-0" style={{ backgroundImage: STAR, backgroundSize: "90px 90px" }} />
        <div className="absolute inset-[7mm] rounded-[6mm] border-2 border-gold-400/60" />
        <div className="relative flex flex-col items-center px-[20mm]">
          <img src="/brand/logo.webp" alt="" className="h-[48mm] w-[48mm] rounded-full bg-white ring-4 ring-gold-400" />
          <p className="mt-8 font-display text-[28px] font-black leading-snug text-gold-300">{settings.magazine_closing}</p>
          <p className="mt-4 max-w-[140mm] text-[13px] leading-7 text-royal-100">
            الفيديوهات والصور الكاملة لكل نشاط متاحة على منصة المبادرة. امسح أحد الرمزين للوصول مباشرة.
          </p>
          <div className="mt-10 grid grid-cols-2 gap-10">
            {[
              { qr: homeQr, l: "منصة المبادرة" },
              { qr: galleryQr, l: "معرض الإنجاز بالصور والفيديو" },
            ].map((x) => (
              <div key={x.l} className="flex flex-col items-center">
                <div className="qr-svg h-[38mm] w-[38mm] rounded-xl bg-white p-[3mm]" dangerouslySetInnerHTML={{ __html: x.qr }} />
                <div className="mt-2 text-[12px] font-bold">{x.l}</div>
              </div>
            ))}
          </div>
          <div dir="ltr" className="mt-6 text-[11px] text-royal-200">{origin}</div>
          <div className="mt-12 text-[13px] leading-7 text-royal-100">
            {SITE.school} · {SITE.directorate}
            <br />
            {SITE.ministry} — دولة فلسطين · {SITE.year}
          </div>
        </div>
      </section>
    </div>
  );
}
