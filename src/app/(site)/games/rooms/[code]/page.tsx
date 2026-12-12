import type { Metadata } from "next";
import { sql } from "drizzle-orm";
import PageHero from "@/components/PageHero";
import RoomPlayer from "@/components/games/RoomPlayer";
import PuzzleGame from "@/components/games/PuzzleGame";
import { ensurePuzzleTables, rows } from "@/lib/puzzle-server";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "غرفة التحدي الجماعي" };

export default async function RoomPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  await ensurePuzzleTables();
  const [puzzle] = await rows(sql`select 1 as x from puzzle_rooms p where p.code = ${code} and not exists (select 1 from game_rooms g where g.code = p.code)`);
  if (puzzle)
    return (
      <div className="mx-auto max-w-[1500px] px-3 py-5">
        <PuzzleGame code={code} />
      </div>
    );
  return (
    <>
      <PageHero icon="🏁" title="غرفة التحدي الجماعي" subtitle="العبوا معاً، وتنافسوا بروح التعاون!" tone="from-emerald-600 via-teal-700 to-royal-800" crumbs={[{ href: "/games", label: "الألعاب" }, { href: "/games/rooms", label: "غرف التحدي" }]} />
      <div className="mx-auto max-w-7xl px-4 py-8">
        <RoomPlayer code={code} />
      </div>
    </>
  );
}
