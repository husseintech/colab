import { sql } from "drizzle-orm";
import { ok, fail, readJson, requireAdmin, str, int } from "@/lib/api";
import { ensurePuzzleTables, rows } from "@/lib/puzzle-server";
import { PUZZLE_SCENES, PUZZLE_SIZES } from "@/lib/puzzle";
import { GRADES } from "@/lib/site";

export const dynamic = "force-dynamic";

export async function GET() {
  const { res } = await requireAdmin();
  if (res) return res;
  await ensurePuzzleTables();
  const [list, images] = await Promise.all([
    rows(sql`
      select r.id, r.code, r.title, r.image, r.grade, r.status, r.start_at as "startAt", r.cols * r.rows as pieces, r.activity_id as "activityId",
        (select count(*) from puzzle_players p where p.room_id = r.id)::int as players
      from puzzle_rooms r order by r.id desc limit 50`),
    rows(sql`select id, title, url from puzzle_images order by id desc`),
  ]);
  return ok({ rooms: list, images });
}

export async function POST(req: Request) {
  const { res } = await requireAdmin();
  if (res) return res;
  await ensurePuzzleTables();
  const b = await readJson(req);
  const size = PUZZLE_SIZES[int(b?.pieces, 20) as keyof typeof PUZZLE_SIZES];
  if (!size) return fail("عدد القطع غير صالح");
  const grade = str(b?.grade, 20);
  if (grade && !GRADES.includes(grade)) return fail("الصف غير صالح");

  const custom = await rows<{ id: number; title: string; url: string }>(sql`select id, title, url from puzzle_images`);
  const scenes = [...PUZZLE_SCENES, ...custom.map((c) => ({ key: `u${c.id}`, title: c.title, url: c.url }))];
  const want = str(b?.scene, 40) || "random";
  const scene = want === "random" ? scenes[Math.floor(Math.random() * scenes.length)] : scenes.find((s) => s.key === want);
  if (!scene) return fail("الصورة غير موجودة");
  const title = str(b?.title, 120) || `ركّبها معاً: ${scene.title}`;
  const start = new Date(str(b?.startAt, 40));
  if (isNaN(start.getTime())) return fail("موعد البدء غير صالح");
  const seed = Math.floor(Math.random() * 2 ** 31);

  for (let k = 0; k < 8; k++) {
    const code = String(Math.floor(10000 + Math.random() * 90000));
    // رمز لا يتكرر مع غرف الأسئلة لأن الطلبة يدخلون من المكان نفسه
    const [taken] = await rows(sql`select 1 as x from game_rooms where code = ${code}`);
    if (taken) continue;
    const [row] = await rows<{ id: number; code: string }>(sql`
      insert into puzzle_rooms (code, title, scene_title, image, cols, rows, grade, seed, start_at)
      values (${code}, ${title}, ${scene.title}, ${scene.url}, ${size.cols}, ${size.rows}, ${grade}, ${seed}, ${start.toISOString()})
      on conflict (code) do nothing returning id, code`);
    if (row) return ok(row, 201);
  }
  return fail("تعذر توليد رمز الغرفة، أعد المحاولة", 500);
}
