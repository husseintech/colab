import { sql } from "drizzle-orm";
import { ok, fail, requireAdmin, int } from "@/lib/api";
import { ensurePuzzleTables, rebalance, rows } from "@/lib/puzzle-server";

export const dynamic = "force-dynamic";
type Ctx = { params: Promise<{ id: string }> };

/** بدء اللعبة: تُنشأ القطع وتوزع على الحاضرين */
export async function POST(_req: Request, { params }: Ctx) {
  const { res } = await requireAdmin();
  if (res) return res;
  await ensurePuzzleTables();
  const id = int((await params).id);
  const [room] = await rows<{ pieces: number; online: number; status: string }>(sql`
    select cols * rows as pieces, status,
      (select count(*) from puzzle_players p where p.room_id = r.id and p.seen_at > now() - interval '25 seconds')::int as online
    from puzzle_rooms r where id = ${id}`);
  if (!room) return fail("الغرفة غير موجودة", 404);
  if (room.status !== "waiting") return fail("بدأت اللعبة من قبل");
  if (!room.online) return fail("انتظر دخول الطلبة أولاً");
  await rows(sql`insert into puzzle_pieces (room_id, idx) select ${id}, g from generate_series(0, ${room.pieces - 1}::int) g on conflict do nothing`);
  await rows(sql`update puzzle_rooms set status = 'playing', started_at = now() where id = ${id} and status = 'waiting'`);
  await rebalance(id);
  return ok({ ok: true });
}

export async function DELETE(_req: Request, { params }: Ctx) {
  const { res } = await requireAdmin();
  if (res) return res;
  await ensurePuzzleTables();
  await rows(sql`delete from puzzle_rooms where id = ${int((await params).id)}`);
  return ok({ ok: true });
}
