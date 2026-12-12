import { sql } from "drizzle-orm";
import { getAdmin, getStudent } from "@/lib/auth";
import { ok, fail } from "@/lib/api";
import { finishIfComplete, getRoom, rebalance, rows, serialFor, startIfDue } from "@/lib/puzzle-server";
import { ONLINE_MS, type PuzzleState } from "@/lib/puzzle";

export const dynamic = "force-dynamic";

export async function GET(_req: Request, { params }: { params: Promise<{ code: string }> }) {
  const [student, admin] = await Promise.all([getStudent(), getAdmin()]);
  if (!student && !admin) return fail("سجّل الدخول أولاً", 401);
  const code = (await params).code;
  let room = await getRoom(code);
  if (!room) return fail("الغرفة غير موجودة", 404);

  if (student) await rows(sql`update puzzle_players set seen_at = now() where room_id = ${room.id} and student_id = ${student.id}`);
  if (room.status === "waiting" && room.msToStart === 0 && (await startIfDue(room.id))) {
    room = (await getRoom(code))!;
  } else if (room.status === "playing") {
    const [stale] = await rows(sql`
      select 1 as x from puzzle_pieces pc left join puzzle_players p on p.room_id = pc.room_id and p.student_id = pc.owner_id
      where pc.room_id = ${room.id} and not pc.placed
        and (p.student_id is null or p.seen_at < now() - make_interval(secs => ${ONLINE_MS / 1000})) limit 1`);
    if (stale) await rebalance(room.id);
  } else if (room.status === "done" && !room.rewarded) {
    await finishIfComplete(room.id);
    room = (await getRoom(code))!;
  }

  const [players, pieces, cert] = await Promise.all([
    rows<{ id: number; full_name: string; online: boolean; placed: number }>(sql`
      select p.student_id as id, s.full_name, p.seen_at > now() - make_interval(secs => ${ONLINE_MS / 1000}) as online,
        (select count(*) from puzzle_pieces pc where pc.room_id = p.room_id and pc.placed_by = p.student_id)::int as placed
      from puzzle_players p join students s on s.id = p.student_id where p.room_id = ${room.id} order by s.full_name`),
    rows<PuzzleState["pieces"][number]>(sql`select idx as i, x, y, placed as p, owner_id as o from puzzle_pieces where room_id = ${room.id} order by idx`),
    student && room.status === "done"
      ? rows<{ serial: string }>(sql`select serial from certificates where serial = ${serialFor(room.year, room.seed, room.id, student.id)}`)
      : Promise.resolve([]),
  ]);

  const state: PuzzleState = {
    room: {
      code: room.code, title: room.title, sceneTitle: room.scene_title, image: room.image, cols: room.cols, rows: room.rows,
      status: room.status, grade: room.grade, seed: room.seed, seconds: room.seconds, msToStart: room.msToStart,
    },
    meId: student?.id ?? null,
    joined: !!student && players.some((p) => p.id === student.id),
    isAdmin: !!admin,
    players: players.map((p) => ({ id: p.id, name: p.full_name.split(/\s+/).slice(0, 2).join(" "), online: p.online, placed: p.placed })),
    pieces,
    certificate: cert[0]?.serial ?? null,
  };
  return ok(state);
}
