import Link from "next/link";
import type { Metadata } from "next";
import { getActivities, getDocuments, getPlanProgress, getStats } from "@/lib/queries";
import { DOMAINS, DOMAIN_ORDER, SECTION_MAP, SITE, type SectionKey } from "@/lib/site";
import PageHero from "@/components/PageHero";
import MediaGallery, { type MediaItem, type PublicDoc } from "@/components/MediaGallery";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "معرض الإنجاز بالصور والفيديو",
  description: `معرض صور وفيديوهات أنشطة مبادرة «${SITE.name}» في ${SITE.school} مع التقارير والوثائق.`,
};

export default async function GalleryPage() {
  const [acts, docs, stats, plan] = await Promise.all([
    getActivities(undefined, 1000),
    getDocuments({ publicOnly: true }),
    getStats(),
    getPlanProgress(),
  ]);

  const items: MediaItem[] = [];
  for (const a of acts) {
    const base = {
      activityId: a.id,
      activityTitle: a.title,
      section: a.section,
      sectionTitle: SECTION_MAP[a.section as SectionKey]?.title ?? "",
      domain: a.domain,
      date: a.activityDate,
      cover: a.imageUrls[0] ?? "",
    };
    a.videoUrls.forEach((src, i) => items.push({ ...base, key: `v${a.id}-${i}`, kind: "video", src }));
    a.imageUrls.forEach((src, i) => items.push({ ...base, key: `i${a.id}-${i}`, kind: "image", src }));
  }
  const titles = Object.fromEntries(acts.map((a) => [a.id, a.title]));
  const publicDocs: PublicDoc[] = docs.map((d) => ({
    id: d.id,
    title: d.title,
    description: d.description,
    kind: d.kind,
    url: d.url,
    mimeType: d.mimeType,
    sizeBytes: d.sizeBytes,
    activityId: d.activityId,
    activityTitle: d.activityId ? titles[d.activityId] ?? "" : "",
  }));

  const nImages = items.filter((i) => i.kind === "image").length;
  const nVideos = items.length - nImages;
  const planPct = plan.total ? Math.round((plan.done / plan.total) * 100) : 0;
  const tiles = [
    { v: stats.activities, l: "نشاطاً موثقاً", i: "🗂️" },
    { v: nImages, l: "صورة", i: "🖼️" },
    { v: nVideos, l: "فيديو", i: "🎬" },
    { v: publicDocs.length, l: "وثيقة وتقرير", i: "📑" },
    { v: stats.activityParticipants, l: "مشاركاً في الأنشطة", i: "👥" },
    { v: planPct, l: "٪ من بنود الخطة منجزة", i: "✅" },
  ];

  return (
    <>
      <PageHero
        icon="🎞️"
        title="معرض الإنجاز"
        subtitle="كل ما نُفِّذ في المبادرة بالصور والفيديو والوثائق في مكان واحد — مرتباً حسب المجالات والبرامج، ومع كل صورة رابط إلى تفاصيل النشاط وتقريره المطبوع."
        crumbs={[{ href: "/gallery", label: "معرض الإنجاز" }]}
      >
        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {tiles.map((t) => (
            <div key={t.l} className="rounded-2xl bg-white/10 p-4 text-center ring-1 ring-white/20">
              <div className="text-2xl">{t.i}</div>
              <div className="mt-1 font-display text-3xl font-black text-gold-300">{Number(t.v).toLocaleString("ar-EG")}</div>
              <div className="text-xs text-white/80">{t.l}</div>
            </div>
          ))}
        </div>
      </PageHero>

      <div className="mx-auto max-w-7xl px-4 py-10">
        <MediaGallery
          items={items}
          docs={publicDocs}
          domains={DOMAIN_ORDER.map((d) => ({ key: d, title: DOMAINS[d].title, icon: DOMAINS[d].icon }))}
        />
        <div className="mt-12 rounded-2xl bg-royal-50 p-6 text-center ring-1 ring-royal-100">
          <p className="font-semibold text-royal-900">لعرض كل نشاط بالتفصيل مع مؤشرات الإنجاز، تصفّح سجل الإنجاز الإلكتروني.</p>
          <Link href="/portfolio" className="btn-primary mt-4">📂 سجل الإنجاز</Link>
        </div>
      </div>
    </>
  );
}
