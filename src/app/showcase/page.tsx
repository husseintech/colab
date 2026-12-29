import type { Metadata } from "next";
import { getActivities, getPlanProgress, getSettings, getStats } from "@/lib/queries";
import { qrSvg, siteOrigin } from "@/lib/print";
import { DOMAIN_ORDER, DOMAINS, SECTIONS, SECTION_MAP, type SectionKey } from "@/lib/site";
import { formatDate } from "@/lib/utils";
import Showcase, { type Slide } from "@/components/showcase/Showcase";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "عرض المبادرة", robots: { index: false } };

/** عدد الأنشطة المعروضة من كل مجال */
const PER_DOMAIN = 2;

/** عرض بملء الشاشة لجهاز العرض: يُبنى تلقائياً من أحدث الأنشطة المنشورة */
export default async function ShowcasePage() {
  const [settings, stats, all, plan, origin] = await Promise.all([getSettings(), getStats(), getActivities(undefined, 500), getPlanProgress(), siteOrigin()]);
  const withPhotos = all.filter((a) => a.imageUrls.length);
  const cover = withPhotos.find((a) => a.domain === "achievement") ?? withPhotos[0];

  const slides: Slide[] = [
    { kind: "title", title: settings.hero_title, image: cover?.imageUrls[0] ?? null },
    {
      kind: "numbers",
      items: [
        { value: stats.activities, label: "نشاطاً منفذاً وموثقاً" },
        { value: stats.activityParticipants, label: "مشاركة من الطلبة والمعلمين والأهالي" },
        { value: all.reduce((n, a) => n + a.imageUrls.length, 0), label: "صورة توثّق العمل" },
        { value: all.reduce((n, a) => n + a.videoUrls.length, 0), label: "فيديو من داخل المدرسة" },
        { value: stats.certificates, label: "شهادة تعاون" },
        { value: plan.total ? Math.round((plan.done / plan.total) * 100) : 0, label: "من الخطة الإجرائية أُنجز", suffix: "٪" },
      ].filter((x) => x.value > 0),
    },
  ];
  for (const d of DOMAIN_ORDER) {
    const mine = withPhotos.filter((a) => a.domain === d);
    slides.push({
      kind: "domain",
      domain: d,
      title: DOMAINS[d].title.replace("مجال ", ""),
      text: DOMAINS[d].desc,
      programs: SECTIONS.filter((s) => s.domain === d).map((s) => ({ key: s.key, title: s.title })),
      images: mine.slice(0, 3).map((a) => a.imageUrls[0]),
    });
    for (const a of mine.slice(0, PER_DOMAIN))
      slides.push({
        kind: "activity",
        domain: d,
        title: a.title,
        text: a.description,
        program: SECTION_MAP[a.section as SectionKey]?.title ?? "",
        date: formatDate(a.activityDate),
        participants: a.participantsCount,
        images: a.imageUrls.slice(0, 3),
        video: a.videoUrls[0] ?? null,
      });
  }
  slides.push({ kind: "end", qr: await qrSvg(origin), url: origin.replace(/^https?:\/\//, "") });

  return <Showcase slides={slides} />;
}
