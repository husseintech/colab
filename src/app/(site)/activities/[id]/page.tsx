import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getActivity, getActivityDocuments } from "@/lib/queries";
import { qrSvg, siteOrigin } from "@/lib/print";
import { DOC_KINDS, DOC_TYPE_ICON, docType } from "@/lib/documents";
import { DOMAINS, SECTION_MAP, type DomainKey, type SectionKey } from "@/lib/site";
import { formatDate, lines } from "@/lib/utils";
import PageHero from "@/components/PageHero";
import Gallery from "@/components/Gallery";
import VideoEmbed from "@/components/VideoEmbed";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

async function load(params: Props["params"]) {
  const id = parseInt((await params).id, 10);
  if (!Number.isFinite(id)) return null;
  const a = await getActivity(id);
  return a && a.published ? a : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const a = await load(params);
  return { title: a?.title ?? "نشاط غير موجود", description: a?.description.slice(0, 160) };
}

export default async function ActivityPage({ params }: Props) {
  const a = await load(params);
  if (!a) notFound();
  const domain = DOMAINS[a.domain as DomainKey];
  const section = SECTION_MAP[a.section as SectionKey];
  const indicators = lines(a.indicators);
  const [origin, docs] = await Promise.all([siteOrigin(), getActivityDocuments(a.id)]);
  const qr = await qrSvg(`${origin}/activities/${a.id}`);

  return (
    <>
      <PageHero
        icon={section?.icon}
        title={a.title}
        tone={domain?.bg}
        crumbs={[
          { href: "/portfolio", label: "سجل الإنجاز" },
          ...(section ? [{ href: `/portfolio/${section.key}`, label: section.title }] : []),
        ]}
      >
        <div className="mt-6 flex flex-wrap gap-2 text-sm">
          <span className="chip bg-white/15 px-3 py-1.5 ring-1 ring-white/25">{domain?.icon} {domain?.title}</span>
          <span className="chip bg-white/15 px-3 py-1.5 ring-1 ring-white/25">📅 {formatDate(a.activityDate)}</span>
          {a.participantsCount > 0 && (
            <span className="chip bg-white/15 px-3 py-1.5 ring-1 ring-white/25">👥 {a.participantsCount.toLocaleString("ar-EG")} مشاركاً</span>
          )}
        </div>
      </PageHero>

      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 lg:grid-cols-3">
        <div className="space-y-8 lg:col-span-2">
          {a.description && (
            <div className="card p-6 md:p-8">
              <h2 className="mb-3 font-display text-xl font-extrabold text-royal-900">📝 وصف النشاط</h2>
              <p className="whitespace-pre-line text-lg leading-9 text-slate-700">{a.description}</p>
            </div>
          )}
          {a.videoUrls.length > 0 && (
            <div className="space-y-4">
              <h2 className="font-display text-xl font-extrabold text-royal-900">🎬 الفيديوهات</h2>
              {a.videoUrls.map((v, i) => (
                <VideoEmbed key={i} url={v} title={`${a.title} - فيديو ${i + 1}`} />
              ))}
            </div>
          )}
          {a.imageUrls.length > 0 && (
            <div>
              <h2 className="mb-4 font-display text-xl font-extrabold text-royal-900">🖼️ معرض الصور</h2>
              <Gallery images={a.imageUrls} title={a.title} />
            </div>
          )}
        </div>
        <aside className="space-y-6">
          <div className="card p-6 text-center">
            <div className="qr-svg mx-auto h-40 w-40" dangerouslySetInnerHTML={{ __html: qr }} />
            <p className="mt-3 text-sm text-slate-500">رمز QR الخاص بهذا النشاط</p>
            <a href={`/report/activity/${a.id}`} target="_blank" className="btn-primary mt-4 w-full">🖨️ التقرير القابل للطباعة</a>
            <a href={`/gallery/${a.id}`} className="btn-ghost mt-2 w-full">📁 ألبوم النشاط في معرض الإنجاز</a>
          </div>
          {docs.length > 0 && (
            <div className="card p-6">
              <h2 className="mb-3 font-display text-xl font-extrabold text-royal-900">📎 ملفات مرفقة</h2>
              <ul className="space-y-2">
                {docs.map((d) => (
                  <li key={d.id}>
                    <a href={d.url} target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-xl bg-slate-50 p-3 text-sm hover:bg-royal-50">
                      <span className="text-xl">{DOC_TYPE_ICON[docType(d.mimeType, d.url)]}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-bold text-royal-900">{d.title}</span>
                        <span className="text-xs text-slate-500">{DOC_KINDS[d.kind]?.label}</span>
                      </span>
                      <span className="text-royal-600">↗</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div className="card p-6">
            <h2 className="mb-4 font-display text-xl font-extrabold text-royal-900">✅ مؤشرات الإنجاز</h2>
            {indicators.length ? (
              <ul className="space-y-3">
                {indicators.map((i, k) => (
                  <li key={k} className="flex gap-3 rounded-xl bg-emerald-50 p-3 text-sm leading-6 text-emerald-900">
                    <span className="font-bold">✔</span>
                    <span>{i}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-slate-500">لم تُسجَّل مؤشرات لهذا النشاط.</p>
            )}
          </div>
          {section && (
            <Link href={`/portfolio/${section.key}`} className="card block p-6 transition hover:shadow-lg">
              <div className="text-sm text-slate-500">ضمن برنامج</div>
              <div className="mt-1 font-display text-lg font-extrabold text-royal-900">{section.icon} {section.title}</div>
              <div className="mt-2 text-sm text-royal-600">عرض جميع أنشطة البرنامج ←</div>
            </Link>
          )}
        </aside>
      </div>
    </>
  );
}
