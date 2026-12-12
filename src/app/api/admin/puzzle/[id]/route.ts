import { sql } from "drizzle-orm";
import { ok, fail, requireAdmin, int } from "@/lib/api";
import { ensurePuzzleTables, rows } from "@/lib/puzzle-server";

export const dynamic = "force-dynamic";
type Ctx = { params: Promise<{ id: string }> };

export async function DELETE(_req: Request, { params }: Ctx) {
  const { res } = await requireAdmin();
  if (res) return res;
  await ensurePuzzleTables();
  await rows(sql`delete from puzzle_rooms where id = ${int((await params).id)}`);
  return ok({ ok: true });
}
