import { sql } from "drizzle-orm";
import { getStudent } from "@/lib/auth";
import { ok, fail, readJson, int } from "@/lib/api";
import { finishIfComplete, getRoom, rows } from "@/lib/puzzle-server";
import { BOARD_H, BOARD_W, snapDistance, targetOf } from "@/lib/puzzle";

export const dynamic = "force-dynamic";

/** تحريك قطعة: كل طالب يحرّك قطعه فقط، والخادم هو من يقرر تثبيتها */
export async function POST(req: Request, { params }: { params: Promise<{ code: string }> }) {
  const student = await getStudent();
  if (!student) return fail("سجّل الدخول أولاً", 401);
  const room = await getRoom((await params).code);
  if (!room || room.status !== "playing") return fail("اللعبة غير جارية", 409);
  const b = await readJson(req);
  const i = int(b?.i, -1);
  let x = typeof b?.x === "number" && Number.isFinite(b.x) ? Math.max(-60, Math.min(BOARD_W, b.x)) : null;
  let y = typeof b?.y === "number" && Number.isFinite(b.y) ? Math.max(-60, Math.min(BOARD_H, b.y)) : null;
  if (x === null || y === null) x = y = null;

  const t = targetOf(i, room.cols, room.rows);
  const snap = b?.drop === true && x !== null && y !== null && Math.hypot(x - t.x, y - t.y) <= snapDistance(room.cols, room.rows);
  if (snap) ({ x, y } = t);

  const updated = await rows(sql`
    update puzzle_pieces set x = ${x}, y = ${y}, placed = ${snap}, placed_by = ${snap ? student.id : null}
    where room_id = ${room.id} and idx = ${i} and owner_id = ${student.id} and not placed
    returning idx`);
  if (!updated.length) return fail("هذه القطعة ليست معك", 409);
  if (snap) await finishIfComplete(room.id);
  return ok({ placed: snap });
}
