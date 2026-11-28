import type { Metadata } from "next";
import { getStudent } from "@/lib/auth";
import PageHero from "@/components/PageHero";
import StudentBar from "@/components/games/StudentBar";
import RoomList from "@/components/games/RoomList";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "غرف التحدي الجماعي" };

export default async function RoomsPage() {
  const student = await getStudent();
  return (
    <>
      <PageHero icon="🏁" title="غرف التحدي الجماعي" subtitle="ألعاب تعليمية مباشرة يلعبها الصف معاً في موعد محدد: الأسرع والأدق يتصدّر، والتعاون يفوز!" tone="from-emerald-600 via-teal-700 to-royal-800" crumbs={[{ href: "/games", label: "الألعاب" }, { href: "/games/rooms", label: "غرف التحدي" }]} />
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-10">
        <StudentBar student={student} />
        <RoomList />
      </div>
    </>
  );
}
