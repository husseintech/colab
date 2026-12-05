import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import { notFound } from "next/navigation";
import LabActivity from "@/components/lab/LabActivity";
import { ACTIVITY_MAP } from "@/lib/lab/activities";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "مختبر التكنولوجيا" };

export default async function LabActivityPage({ params }: { params: Promise<{ code: string; activity: string }> }) {
  const { code, activity } = await params;
  if (!ACTIVITY_MAP.has(activity)) notFound();
  return (
    <>
      <PageHero icon="🔬" title="مختبر التكنولوجيا" subtitle="أنشطة كتاب التكنولوجيا للصف السادس، نركّبها ونجرّبها معاً عن بُعد وفي أي وقت." tone="from-royal-700 via-teal-700 to-emerald-800" crumbs={[{ href: "/games", label: "الألعاب" }, { href: "/games/lab", label: "المختبر" }]} />
      <div className="mx-auto max-w-7xl px-4 py-8">
        <LabActivity key={activity} code={code} id={activity} />
      </div>
    </>
  );
}
