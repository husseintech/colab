import type { Metadata } from "next";
import PuzzleManager from "@/components/admin/PuzzleManager";

export const metadata: Metadata = { title: "ركّبها معاً" };

export default function AdminPuzzlePage() {
  return <PuzzleManager />;
}
