import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getActivityDocuments } from "@/lib/queries";
import { getAlbums } from "@/lib/gallery";
import { qrSvg, siteOrigin } from "@/lib/print";
import { formatDate, toImageUrl } from "@/lib/utils";
import { DOC_KINDS, DOC_TYPE_ICON, docType } from "@/lib/documents";
import { DOMAIN_HEX } from "@/components/print/theme";
import type { DomainKey } from "@/lib/site";
import VideoTheater from "@/components/gallery/VideoTheater";
import PhotoAlbum from "@/components/gallery/PhotoAlbum";
import ReportPreview from "@/components/gallery/ReportPreview";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ id: string }> };

async function load(params: Props["params"]) {
  const id = parseInt((await params).id, 10);
  const albums = await getAlbums();
  const i = albums.findIndex((a) => a.id === id);
  return i < 0 ? null : { albums, i, a: albums[i] };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const r = await load(params);
  return { title: r ? `ألبوم: ${r.a.title}` : "ألبوم غير موجود", description: r?.a.description.slice(0, 160) };
}

const fmt = (n: number) => n.toLocaleString("ar-EG");

export default async function AlbumPage({ params }: Props) {
  const r = await load(params);
  if (!r) notFound();
  const { a, albums, i } = r;
  const c = DOMAIN_HEX[a.domain as DomainKey] ?? DOMAIN_HEX.planning;
  const [origin, docs] = await Promise.all([siteOrigin(), getActivityDocuments(a.id)]);
  const qr = await qrSvg(`${origin}/gallery/${a.id}`);
  const prev = albums[i - 1];
  const next = albums[i + 1];
  const related = albums.filter((x) => x.section === a.section && x.id !== a.id).slice(0, 4);
  const hero = a.images[0] ? toImageUrl(a.images[0]) : "";

  return (
    <>
      {/* رأس الألبوم */}
      <section className="relative overflow-hidden text-white" style={{ background: `linear-gradient(135deg, ${c.dark}, ${c.main})` }}>
        {hero && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={hero} alt="" referrerPolicy="no-referrer" className="absolute inset-0 h-full w-full object-cover opacity-20 blur-sm" />
        )}
        <div className="relative mx-auto max-w-7xl px-4 py-10 md:py-14">
          <nav className="mb-4 flex flex-wrap items-center gap-1 text-sm text-white/75">
            <Link href="/gallery" className="hover:text-gold-300">معرض الإنجاز</Link>
            <span>‹</span>
            <span>{a.sectionIcon} {a.sectionTitle}</span>
          </nav>
          <h1 className="max-w-4xl font-display text-3xl font-black leading-tight md:text-5xl">{a.title}</h1>
          <div className="mt-5 flex flex-wrap gap-2 text-sm">
            <span className="chip bg-white/15 px-3 py-1.5 ring-1 ring-white/25">📅 {formatDate(a.date)}</span>
            <span className="chip bg-white/15 px-3 py-1.5 ring-1 ring-white/25">{a.domainTitle}</span>
            <span className="chip bg-white/15 px-3 py-1.5 ring-1 ring-white/25">🖼️ {fmt(a.images.length)} صورة</span>
            <span className="chip bg-white/15 px-3 py-1.5 ring-1 ring-white/25">🎬 {fmt(a.videos.length)} فيديو</span>
            {a.participants > 0 && <span className="chip bg-white/15 px-3 py-1.5 ring-1 ring-white/25">👥 {fmt(a.participants)} مشاركاً</span>}
          </div>
          <div className="mt-6 flex flex-wrap gap-2">
            {a.videos.length > 0 && <a href="#videos" className="btn-gold">▶ مشاهدة الفيديوهات</a>}
            {a.images.length > 0 && <a href="#photos" className="rounded-xl bg-white/15 px-5 py-2.5 font-bold ring-1 ring-white/30 hover:bg-white/25">🖼️ الصور</a>}
            <a href={`/report/activity/${a.id}`} target="_blank" className="rounded-xl bg-white/15 px-5 py-2.5 font-bold ring-1 ring-white/30 hover:bg-white/25">📄 التقرير الرسمي</a>
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 lg:grid-cols-3">
        <div className="min-w-0 space-y-10 lg:col-span-2">
          {a.description && (
            <div className="card p-6">
              <h2 className="mb-2 font-display text-xl font-extrabold text-royal-900">📝 عن النشاط</h2>
              <p className="whitespace-pre-line text-lg leading-9 text-slate-700">{a.description}</p>
            </div>
          )}
          {a.videos.length > 0 && (
            <section id="videos" className="scroll-mt-24">
              <h2 className="mb-4 font-display text-2xl font-black text-royal-900">🎬 فيديوهات النشاط</h2>
              <VideoTheater
                videos={a.videos.map((src, k) => ({ src, title: a.videos.length > 1 ? `${a.title} — فيديو ${fmt(k + 1)}` : a.title, subtitle: formatDate(a.date), cover: a.images[0] }))}
              />
            </section>
          )}
          {a.images.length > 0 && (
            <section id="photos" className="scroll-mt-24">
              <h2 className="mb-4 font-display text-2xl font-black text-royal-900">🖼️ صور النشاط ({fmt(a.images.length)})</h2>
              <PhotoAlbum images={a.images} title={a.title} />
            </section>
          )}
          {!a.videos.length && !a.images.length && <p className="card p-10 text-center text-slate-500">لم تُرفع صور أو فيديوهات لهذا النشاط بعد.</p>}
        </div>

        <aside className="space-y-6">
          <div className="card p-5">
            <h2 className="mb-3 font-display text-xl font-extrabold text-royal-900">📄 التقرير الرسمي للنشاط</h2>
            <ReportPreview id={a.id} title={a.title} />
            <a href={`/report/activity/${a.id}`} target="_blank" className="btn-primary mt-4 w-full">🖨️ فتح التقرير وطباعته</a>
          </div>
          {a.indicators.length > 0 && (
            <div className="card p-5">
              <h2 className="mb-3 font-display text-xl font-extrabold text-royal-900">✅ مؤشرات الإنجاز</h2>
              <ul className="space-y-2">
                {a.indicators.map((x, k) => (
                  <li key={k} className="flex gap-2 rounded-xl bg-emerald-50 p-2.5 text-sm text-emerald-900">
                    <span>✔</span>
                    <span>{x}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {docs.length > 0 && (
            <div className="card p-5">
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
          <div className="card p-5 text-center">
            <div className="qr-svg mx-auto h-36 w-36" dangerouslySetInnerHTML={{ __html: qr }} />
            <p className="mt-2 text-sm text-slate-500">رمز QR لهذا الألبوم</p>
          </div>
        </aside>
      </div>

      {/* التنقل بين الألبومات */}
      <div className="mx-auto max-w-7xl px-4 pb-14">
        <div className="grid gap-3 sm:grid-cols-2">
          {prev ? (
            <Link href={`/gallery/${prev.id}`} className="card flex items-center gap-3 p-4 transition hover:shadow-lg">
              <span className="text-2xl text-royal-600">→</span>
              <span className="min-w-0">
                <span className="block text-xs text-slate-500">الألبوم السابق</span>
                <span className="block truncate font-bold text-royal-900">{prev.title}</span>
              </span>
            </Link>
          ) : <span />}
          {next && (
            <Link href={`/gallery/${next.id}`} className="card flex items-center justify-end gap-3 p-4 text-left transition hover:shadow-lg">
              <span className="min-w-0">
                <span className="block text-xs text-slate-500">الألبوم التالي</span>
                <span className="block truncate font-bold text-royal-900">{next.title}</span>
              </span>
              <span className="text-2xl text-royal-600">←</span>
            </Link>
          )}
        </div>
        {related.length > 0 && (
          <div className="mt-10">
            <h2 className="mb-4 font-display text-xl font-black text-royal-900">ألبومات أخرى من «{a.sectionTitle}»</h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((x) => (
                <Link key={x.id} href={`/gallery/${x.id}`} className="card group overflow-hidden transition hover:shadow-lg">
                  <div className="aspect-video overflow-hidden bg-gradient-to-br from-royal-700 to-royal-950">
                    {x.images[0] ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={toImageUrl(x.images[0])} alt="" loading="lazy" referrerPolicy="no-referrer" className="h-full w-full object-cover transition group-hover:scale-105" />
                    ) : (
                      <div className="grid h-full place-items-center text-4xl">{x.sectionIcon}</div>
                    )}
                  </div>
                  <div className="p-3 text-sm font-bold text-royal-900">{x.title}</div>
                </Link>
              ))}
            </div>
          </div>
        )}
        <div className="mt-10 text-center">
          <Link href="/gallery" className="btn-ghost">↩ العودة إلى معرض الإنجاز</Link>
        </div>
      </div>
    </>
  );
}
