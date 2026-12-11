import { eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { ok, fail, readJson, requireAdmin, str } from "@/lib/api";
import { GAME_MAP } from "@/games/registry";

export const dynamic = "force-dynamic";

/**
 * تصفير المتصدرين: يحذف نتائج لعبة واحدة (game = slug) أو كل الألعاب (game = "all").
 * لا يمسّ الطلبة ولا الشارات ولا نتائج الغرف الجماعية.
 */
export async function DELETE(req: Request) {
  const { res } = await requireAdmin();
  if (res) return res;
  const b = await readJson(req);
  const game = str(b?.game, 60);
  const db = getDb();
  if (game === "all") {
    const rows = await db.delete(schema.gameScores).returning({ id: schema.gameScores.id });
    return ok({ deleted: rows.length });
  }
  if (!GAME_MAP[game]) return fail("لعبة غير معروفة");
  const rows = await db.delete(schema.gameScores).where(eq(schema.gameScores.gameSlug, game)).returning({ id: schema.gameScores.id });
  return ok({ deleted: rows.length });
}
