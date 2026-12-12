import type { Metadata } from "next";
import PuzzleGame from "@/components/games/PuzzleGame";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "ركّبها معاً" };

export default async function PuzzleRoomPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  return (
    <div className="mx-auto max-w-[1500px] px-3 py-5">
      <PuzzleGame code={code} />
    </div>
  );
}
