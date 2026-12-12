import type { Metadata } from "next";
import { getStudent } from "@/lib/auth";
import PageHero from "@/components/PageHero";
import StudentBar from "@/components/games/StudentBar";
import PuzzleList from "@/components/games/PuzzleList";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "ركّبها معاً" };

export default async function PuzzleHome() {
  const student = await getStudent();
  return (
    <>
      <PageHero icon="🧩" title="ركّبها معاً" subtitle="لوحة واحدة، وفريق واحد: لكل طالب قطعه، ولا تكتمل الصورة إلا بالتعاون." tone="from-emerald-600 via-teal-700 to-royal-800" crumbs={[{ href: "/games", label: "الألعاب" }, { href: "/games/puzzle", label: "ركّبها معاً" }]} />
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-10">
        <StudentBar student={student} />
        <PuzzleList />
      </div>
    </>
  );
}
