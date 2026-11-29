import type { Metadata } from "next";
import { getPlanProgress, getStats } from "@/lib/queries";
import { getAlbums, getPublicDocs } from "@/lib/gallery";
import { DOMAINS, DOMAIN_ORDER, SITE } from "@/lib/site";
import PageHero from "@/components/PageHero";
import GalleryHome from "@/components/gallery/GalleryHome";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "معرض الإنجاز — ألبومات الأنشطة والفيديو",
  description: `ألبومات صور وفيديوهات أنشطة مبادرة «${SITE.name}» في ${SITE.school} مع التقرير الرسمي لكل نشاط.`,
};

export default async function GalleryPage() {
  const [albums, stats, plan] = await Promise.all([getAlbums(), getStats(), getPlanProgress()]);
  const docs = await getPublicDocs(albums);
  const nImages = albums.reduce((n, a) => n + a.images.length, 0);
  const nVideos = albums.reduce((n, a) => n + a.videos.length, 0);
  const planPct = plan.total ? Math.round((plan.done / plan.total) * 100) : 0;
  const tiles = [
    { v: albums.length, l: "ألبوم نشاط", i: "📁" },
    { v: nImages, l: "صورة", i: "🖼️" },
    { v: nVideos, l: "فيديو", i: "🎬" },
    { v: albums.length, l: "تقريراً رسمياً", i: "📄" },
    { v: stats.activityParticipants, l: "مشاركاً", i: "👥" },
    { v: planPct, l: "٪ من الخطة منجزة", i: "✅" },
  ];

  return (
    <>
      <PageHero
        icon="🎞️"
        title="معرض الإنجاز"
        subtitle="لكل نشاط ألبوم خاص يضم صوره وفيديوهاته وتقريره الرسمي، والفيديوهات مجمّعة حسب الموضوع في مكتبة واحدة يمكن التنقل بينها."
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
      <div className="mx-auto max-w-7xl px-4 pb-16">
        <GalleryHome albums={albums} docs={docs} domains={DOMAIN_ORDER.map((d) => ({ key: d, title: DOMAINS[d].title, icon: DOMAINS[d].icon }))} />
      </div>
    </>
  );
}
