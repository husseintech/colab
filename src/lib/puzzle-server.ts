import "server-only";
import { createHash } from "crypto";
import { sql, type SQL } from "drizzle-orm";
import { getDb } from "@/db";
import { ONLINE_MS } from "./puzzle";

export async function rows<T = Record<string, unknown>>(q: SQL): Promise<T[]> {
  const res = (await getDb().execute(q)) as unknown as { rows?: T[] } | T[];
  return Array.isArray(res) ? res : (res.rows ?? []);
}

let ensured: Promise<void> | null = null;
/** ينشئ جداول اللعبة تلقائياً عند أول استخدام (إضافة فقط — لا يمس أي بيانات قائمة) */
export function ensurePuzzleTables() {
  if (!ensured) {
    ensured = (async () => {
      await rows(sql`CREATE TABLE IF NOT EXISTS puzzle_rooms (
        id serial PRIMARY KEY, code text NOT NULL UNIQUE, title text NOT NULL, scene_title text NOT NULL, image text NOT NULL,
        cols integer NOT NULL, rows integer NOT NULL, grade text NOT NULL DEFAULT '', seed integer NOT NULL,
        status text NOT NULL DEFAULT 'waiting', created_at timestamptz NOT NULL DEFAULT now(),
        started_at timestamptz, completed_at timestamptz, rewarded_at timestamptz, activity_id integer)`);
      await rows(sql`ALTER TABLE puzzle_rooms ADD COLUMN IF NOT EXISTS start_at timestamptz NOT NULL DEFAULT now()`);
      await rows(sql`CREATE TABLE IF NOT EXISTS puzzle_players (
        room_id integer NOT NULL REFERENCES puzzle_rooms(id) ON DELETE CASCADE,
        student_id integer NOT NULL REFERENCES students(id) ON DELETE CASCADE,
        seen_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY (room_id, student_id))`);
      await rows(sql`CREATE TABLE IF NOT EXISTS puzzle_pieces (
        room_id integer NOT NULL REFERENCES puzzle_rooms(id) ON DELETE CASCADE,
        idx integer NOT NULL, owner_id integer, x real, y real,
        placed boolean NOT NULL DEFAULT false, placed_by integer, PRIMARY KEY (room_id, idx))`);
      await rows(sql`CREATE TABLE IF NOT EXISTS student_certificates (
        student_id integer NOT NULL REFERENCES students(id) ON DELETE CASCADE,
        certificate_id integer NOT NULL REFERENCES certificates(id) ON DELETE CASCADE,
        created_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY (student_id, certificate_id))`);
      await rows(sql`CREATE TABLE IF NOT EXISTS puzzle_images (
        id serial PRIMARY KEY, title text NOT NULL, url text NOT NULL, created_at timestamptz NOT NULL DEFAULT now())`);
    })().catch((e) => {
      ensured = null;
      throw e;
    });
  }
  return ensured;
}

export type RoomRow = {
  id: number; code: string; title: string; scene_title: string; image: string; cols: number; rows: number;
  grade: string; seed: number; year: number; status: "waiting" | "playing" | "done"; seconds: number; rewarded: boolean; msToStart: number;
};

export async function getRoom(code: string) {
  await ensurePuzzleTables();
  const [r] = await rows<RoomRow>(sql`
    select id, code, title, scene_title, image, cols, rows, grade, seed, status, extract(year from created_at)::int as year, rewarded_at is not null as rewarded,
      least(2000000000, greatest(0, extract(epoch from (start_at - now())) * 1000))::int as "msToStart",
      coalesce(extract(epoch from (coalesce(completed_at, now()) - started_at)), 0)::int as seconds
    from puzzle_rooms where code = ${code}`);
  return r ?? null;
}

/** تبدأ اللعبة وحدها في موعدها متى حضر طالب واحد على الأقل (المتأخرون يأخذون نصيبهم عند دخولهم) */
export async function startIfDue(roomId: number) {
  const [due] = await rows<{ pieces: number }>(sql`
    select cols * rows as pieces from puzzle_rooms r where id = ${roomId} and status = 'waiting' and start_at <= now()
      and exists (select 1 from puzzle_players p where p.room_id = r.id and p.seen_at > now() - make_interval(secs => ${ONLINE_MS / 1000}))`);
  if (!due) return false;
  await rows(sql`insert into puzzle_pieces (room_id, idx) select ${roomId}, g from generate_series(0, ${due.pieces - 1}::int) g on conflict do nothing`);
  const started = await rows(sql`update puzzle_rooms set status = 'playing', started_at = now() where id = ${roomId} and status = 'waiting' returning id`);
  if (started.length) await rebalance(roomId);
  return true;
}

/** يوزّع قطع المنقطعين (أو غير الموزعة) على الحاضرين، ويساوي نصيب المنضم المتأخر */
export async function rebalance(roomId: number) {
  const players = await rows<{ student_id: number; online: boolean }>(sql`
    select student_id, seen_at > now() - make_interval(secs => ${ONLINE_MS / 1000}) as online
    from puzzle_players where room_id = ${roomId} order by student_id`);
  const online = players.filter((p) => p.online).map((p) => p.student_id);
  if (!online.length) return;
  const open = await rows<{ idx: number; owner_id: number | null; tray: boolean }>(sql`
    select idx, owner_id, x is null as tray from puzzle_pieces where room_id = ${roomId} and not placed order by md5(idx::text || ':' || room_id::text)`);
  // قطع الصينية في آخر القائمة لتُنقل قبل القطع الموضوعة على اللوحة
  open.sort((a, b) => Number(a.tray) - Number(b.tray));
  const hand = new Map<number, number[]>(online.map((id) => [id, []]));
  const orphans: number[] = [];
  for (const p of open) {
    const list = p.owner_id != null ? hand.get(p.owner_id) : undefined;
    if (list) list.push(p.idx);
    else orphans.push(p.idx);
  }
  const changes = new Map<number, number>(); // idx -> owner
  const sorted = () => [...hand.entries()].sort((a, b) => a[1].length - b[1].length);
  for (const idx of orphans) {
    const [id, list] = sorted()[0];
    list.push(idx);
    changes.set(idx, id);
  }
  for (;;) {
    const order = sorted();
    const [id, small] = order[0];
    const big = order[order.length - 1][1];
    if (big.length - small.length < 2) break;
    const idx = big.pop()!;
    small.push(idx);
    changes.set(idx, id);
  }
  for (const [idx, owner] of changes) {
    await rows(sql`update puzzle_pieces set owner_id = ${owner}, x = null, y = null where room_id = ${roomId} and idx = ${idx} and not placed`);
  }
}

export function serialFor(year: number, seed: number, roomId: number, studentId: number) {
  const h = createHash("sha256").update(`${process.env.SESSION_SECRET ?? ""}:${seed}:${roomId}:${studentId}`).digest("hex");
  return `MNS-${year}-P${h.slice(0, 8).toUpperCase()}`;
}

/**
 * عند اكتمال اللوحة: شهادة لكل مشارك + تعبئة نموذج النشاط (مسودة غير منشورة).
 * آمنة للتكرار: إن انقطعت في المنتصف تُكمَل في الطلب التالي دون تكرار.
 */
export async function finishIfComplete(roomId: number) {
  await rows(sql`
    update puzzle_rooms set status = 'done', completed_at = now()
    where id = ${roomId} and status = 'playing'
      and not exists (select 1 from puzzle_pieces where room_id = ${roomId} and not placed)`);
  const [room] = await rows<{ id: number; seed: number; scene_title: string; image: string; pieces: number; day: string; activity_id: number | null; year: number }>(sql`
    select id, seed, extract(year from created_at)::int as year, scene_title, image, cols * rows as pieces, activity_id,
      to_char(completed_at at time zone 'Asia/Hebron', 'YYYY-MM-DD') as day
    from puzzle_rooms where id = ${roomId} and status = 'done' and rewarded_at is null`);
  if (!room) return;

  const players = await rows<{ student_id: number; full_name: string }>(sql`
    select p.student_id, s.full_name from puzzle_players p
    join puzzle_rooms r on r.id = p.room_id
    join students s on s.id = p.student_id
    where p.room_id = ${roomId} and p.seen_at >= r.started_at`);

  const reason = `تقديراً لمشاركته الفاعلة مع زملائه في تركيب لوحة «${room.scene_title}» بروح الفريق الواحد ضمن مبادرة قيمة التعاون`;
  for (const p of players) {
    const serial = serialFor(room.year, room.seed, roomId, p.student_id);
    await rows(sql`
      insert into certificates (serial, recipient_name, recipient_role, title, reason, template, issued_at)
      values (${serial}, ${p.full_name}, 'الطالب', 'شهادة تعاون وتقدير', ${reason}, 'emerald', ${room.day})
      on conflict (serial) do nothing`);
    await rows(sql`
      insert into student_certificates (student_id, certificate_id)
      select ${p.student_id}, id from certificates where serial = ${serial}
      on conflict do nothing`);
  }

  if (room.activity_id == null && players.length) {
    // إدراج النشاط وربطه بالغرفة في عملية واحدة (صف الغرفة مقفل فلا يتكرر)
    await rows(sql`
      with locked as (select id from puzzle_rooms where id = ${roomId} and activity_id is null for update),
      ins as (
        insert into activities (domain, section, title, description, activity_date, image_urls, indicators, participants_count, published)
        select 'achievement', 'group-challenges',
          ${`تركيب لوحة «${room.scene_title}» بشكل تعاوني`},
          ${`نشاط رقمي جماعي ضمن مبادرة قيمة التعاون: شارك ${players.length} من طلبة المدرسة في تركيب لوحة «${room.scene_title}» المكوّنة من ${room.pieces} قطعة، حيث تولّى كل طالب نصيباً من القطع، ولم تكتمل اللوحة إلا بتعاون الجميع.`},
          ${room.day}::date, array[${room.image}]::text[],
          ${["اكتمال اللوحة بمشاركة جماعية", `مشاركة ${players.length} طالباً في النشاط`, "إصدار شهادة تقدير لكل مشارك"].join("\n")},
          ${players.length}, false
        from locked
        returning id
      )
      update puzzle_rooms set activity_id = ins.id from ins where puzzle_rooms.id = ${roomId}`);
  }
  await rows(sql`update puzzle_rooms set rewarded_at = now() where id = ${roomId}`);
}

export async function studentAwards(studentId: number) {
  await ensurePuzzleTables();
  const certificates = await rows<{ serial: string; title: string; reason: string; day: string }>(sql`
    select c.serial, c.title, c.reason, to_char(c.issued_at, 'YYYY-MM-DD') as day
    from student_certificates sc join certificates c on c.id = sc.certificate_id
    where sc.student_id = ${studentId} order by c.id desc`);
  const activities = await rows<{ title: string; kind: string; day: string; done: boolean }>(sql`
    select r.scene_title as title, 'ركّبها معاً' as kind, to_char(r.started_at at time zone 'Asia/Hebron', 'YYYY-MM-DD') as day, r.status = 'done' as done
      from puzzle_players p join puzzle_rooms r on r.id = p.room_id where p.student_id = ${studentId} and r.started_at is not null
    union all
    select g.title, 'غرفة تحدٍّ جماعي', to_char(g.start_at at time zone 'Asia/Hebron', 'YYYY-MM-DD'), g.start_at < now()
      from room_players p join game_rooms g on g.id = p.room_id where p.student_id = ${studentId} and not g.cancelled
    order by day desc`);
  return { certificates, activities };
}
