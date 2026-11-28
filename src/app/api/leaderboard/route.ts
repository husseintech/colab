import { getLeaderboard } from "@/lib/queries";
import { ok } from "@/lib/api";
import { GAME_MAP } from "@/games/registry";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const game = new URL(req.url).searchParams.get("game") ?? "";
  return ok(await getLeaderboard(GAME_MAP[game] ? game : undefined, 50));
}
