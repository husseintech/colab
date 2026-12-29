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
    { v: albums.length, l: "ألبوم نشاط" },
    { v: nImages, l: "صورة" },
    { v: nVideos, l: "فيديو" },
    { v: albums.length, l: "تقريراً رسمياً" },
    { v: stats.activityParticipants, l: "مشاركاً" },
    { v: planPct, l: "٪ من الخطة منجزة" },
  ];

  return (
    <>
      <PageHero
       
        title="معرض الإنجاز"
        subtitle="لكل نشاط ألبوم خاص يضم صوره وفيديوهاته وتقريره الرسمي، والفيديوهات مجمّعة حسب الموضوع في مكتبة واحدة يمكن التنقل بينها."
        crumbs={[{ href: "/gallery", label: "معرض الإنجاز" }]}
      >
        <dl className="mt-8 flex flex-wrap gap-x-10 gap-y-5">
          {tiles.filter((t) => Number(t.v) > 0).map((t) => (
            <div key={t.l} className="flex flex-col-reverse">
              <dt className="text-sm text-royal-200">{t.l}</dt>
              <dd className="font-display text-3xl font-semibold">{Number(t.v).toLocaleString("ar-EG")}</dd>
            </div>
          ))}
        </dl>
      </PageHero>
      <div className="mx-auto max-w-7xl px-4 pb-16">
        <GalleryHome albums={albums} docs={docs} domains={DOMAIN_ORDER.map((d) => ({ key: d, title: DOMAINS[d].title, icon: DOMAINS[d].icon }))} />
      </div>
    </>
  );
}
