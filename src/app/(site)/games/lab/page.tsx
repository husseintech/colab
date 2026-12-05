import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import LabLobby from "@/components/lab/LabLobby";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "مختبر التكنولوجيا" };

export default function LabPage() {

  return (
    <>
      <PageHero icon="🔬" title="مختبر التكنولوجيا" subtitle="أنشطة كتاب التكنولوجيا للصف السادس، نركّبها ونجرّبها معاً عن بُعد وفي أي وقت." tone="from-royal-700 via-teal-700 to-emerald-800" crumbs={[{ href: "/games", label: "الألعاب" }, { href: "/games/lab", label: "المختبر" }]} />
      <div className="mx-auto max-w-7xl px-4 py-8">
        <LabLobby />
      </div>
    </>
  );
}
