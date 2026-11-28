import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import RoomPlayer from "@/components/games/RoomPlayer";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "غرفة التحدي الجماعي" };

export default async function RoomPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  return (
    <>
      <PageHero icon="🏁" title="غرفة التحدي الجماعي" subtitle="العبوا معاً، وتنافسوا بروح التعاون!" tone="from-emerald-600 via-teal-700 to-royal-800" crumbs={[{ href: "/games", label: "الألعاب" }, { href: "/games/rooms", label: "غرف التحدي" }]} />
      <div className="mx-auto max-w-7xl px-4 py-8">
        <RoomPlayer code={code} />
      </div>
    </>
  );
}
