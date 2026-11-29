import type { Metadata } from "next";
import { getActivitiesForPrint, getDocuments, getPlan, getSettings } from "@/lib/queries";
import { SECTIONS } from "@/lib/site";
import MagazineBuilder from "@/components/admin/MagazineBuilder";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "مجلة الإنجاز" };

export default async function MagazineAdmin() {
  const [settings, acts, docs, plan] = await Promise.all([getSettings(), getActivitiesForPrint(), getDocuments(), getPlan()]);
  const perSection = Object.fromEntries(SECTIONS.map((s) => [s.key, acts.filter((a) => a.section === s.key).length]));
  return (
    <MagazineBuilder
      initial={{
        magazine_title: settings.magazine_title,
        magazine_subtitle: settings.magazine_subtitle,
        magazine_intro: settings.magazine_intro,
        magazine_closing: settings.magazine_closing,
      }}
      sections={SECTIONS.map((s) => ({ key: s.key, title: `${s.num}. ${s.title}`, icon: s.icon, count: perSection[s.key] ?? 0 }))}
      summary={{
        activities: acts.length,
        images: acts.reduce((n, a) => n + a.imageUrls.length, 0),
        videos: acts.reduce((n, a) => n + a.videoUrls.length, 0),
        planItems: plan.length,
        planDocs: docs.filter((d) => d.placement === "after_intro").map((d) => d.title),
        appendix: docs.filter((d) => d.placement === "appendix").length,
        activityDocs: docs.filter((d) => d.placement === "activity").length,
      }}
    />
  );
}
