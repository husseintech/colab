import "server-only";
import { and, asc, count, countDistinct, desc, eq, inArray, sql, sum } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { ensureSpeedColumn } from "./documents-server";
import { ensureDocumentsTable } from "./documents-server";

export const SETTING_KEYS = [
  "documentary_url",
  "hero_title",
  "hero_subtitle",
  "intro_text",
  "goals",
  "survey_open",
  "magazine_title",
  "magazine_subtitle",
  "magazine_intro",
  "magazine_closing",
] as const;

export const DEFAULT_SETTINGS: Record<(typeof SETTING_KEYS)[number], string> = {
  documentary_url: "",
  hero_title: "معاً نبني مدرسة متعاونة",
  hero_subtitle:
    "مبادرة «قيمة التعاون داخل المدارس» في مدرسة ذكور المنصور الأساسية — ضمن برنامج تعزيز القيم لوزارة التربية والتعليم العالي للعام الدراسي 2026/2027.",
  intro_text:
    "تنطلق المبادرة من إيماننا بأن التعاون قيمة تربوية أساسية تُسهم في بناء شخصية الطالب، وتنمية روح الفريق والمسؤولية المشتركة، وتعزيز الاحترام المتبادل والانتماء للمدرسة والمجتمع. وتترجم المبادرة هذه القيمة إلى برامج عملية في مجالات التخطيط، والتحصيل الدراسي، والعلاقات الاجتماعية، والبيئة المدرسية.",
  goals: [
    "ترسيخ ثقافة التعاون بين الطلبة والعاملين في المدرسة.",
    "رفع مستوى التحصيل الدراسي عبر تعلّم الأقران والعمل الجماعي.",
    "تعزيز العمل التطوعي والانتماء للمجتمع المحلي في يطا.",
    "توفير بيئة مدرسية نظيفة وجميلة ومحفّزة يصنعها الجميع.",
    "إشراك أولياء الأمور ومؤسسات المجتمع في الحياة المدرسية.",
    "توثيق الإنجاز بأدوات رقمية حديثة وشفافة.",
  ].join("\n"),
  survey_open: "true",
  magazine_title: "مجلة إنجازات مبادرة قيمة التعاون",
  magazine_subtitle: "توثيق شامل لأنشطة المبادرة وبرامجها في مجالات التخطيط والتحصيل الدراسي والعلاقات الاجتماعية والبيئة المدرسية",
  magazine_intro:
    "بسم الله الرحمن الرحيم\nيسعدنا أن نضع بين أيديكم هذا العدد الذي يوثّق مسيرة مبادرة «قيمة التعاون داخل المدارس» في مدرستنا، وما حملته من أنشطة وبرامج شارك فيها الطلبة والمعلمون وأولياء الأمور والمجتمع المحلي بروح الفريق الواحد.\nلقد آمنّا منذ البداية بأن التعاون ليس شعاراً يُرفع، بل سلوك يُمارس كل يوم في الصف والساحة والبيت والحي. وتأتي هذه المجلة شاهداً على ما تحقق، وحافزاً لمواصلة العطاء.\nونتقدم بالشكر لكل من أسهم في إنجاح المبادرة، سائلين الله أن يوفقنا جميعاً لخدمة أبنائنا الطلبة ووطننا الحبيب.",
  magazine_closing: "معاً نبني مدرسة متعاونة… ومجتمعاً متماسكاً",
};

export type Settings = typeof DEFAULT_SETTINGS;

export async function getSettings(): Promise<Settings> {
  const rows = await getDb().select().from(schema.settings);
  const out = { ...DEFAULT_SETTINGS };
  for (const r of rows) if (r.key in out) out[r.key as keyof Settings] = r.value;
  return out;
}

export async function getStats() {
  const db = getDb();
  const [[a], [s], [c], [g], [v], [p]] = await Promise.all([
    db.select({ n: count() }).from(schema.activities).where(eq(schema.activities.published, true)),
    db.select({ n: count() }).from(schema.peerSessions),
    db.select({ n: count() }).from(schema.certificates),
    db.select({ n: countDistinct(schema.gameScores.studentId) }).from(schema.gameScores),
    db.select({ n: count() }).from(schema.volunteers).where(eq(schema.volunteers.status, "approved")),
    db.select({ n: sum(schema.activities.participantsCount) }).from(schema.activities).where(eq(schema.activities.published, true)),
  ]);
  return {
    activities: a.n,
    peerSessions: s.n,
    certificates: c.n,
    gamePlayers: g.n,
    volunteers: v.n,
    participants: g.n + v.n,
    activityParticipants: Number(p.n ?? 0),
  };
}

export async function getActivities(section?: string, limit = 100) {
  const where = section
    ? and(eq(schema.activities.published, true), eq(schema.activities.section, section))
    : eq(schema.activities.published, true);
  return getDb()
    .select()
    .from(schema.activities)
    .where(where)
    .orderBy(desc(schema.activities.activityDate), desc(schema.activities.id))
    .limit(limit);
}

export async function getActivity(id: number) {
  const [row] = await getDb().select().from(schema.activities).where(eq(schema.activities.id, id));
  return row ?? null;
}

export async function getSectionCounts() {
  const rows = await getDb()
    .select({ section: schema.activities.section, n: count() })
    .from(schema.activities)
    .where(eq(schema.activities.published, true))
    .groupBy(schema.activities.section);
  return Object.fromEntries(rows.map((r) => [r.section, r.n])) as Record<string, number>;
}

export async function getPlan() {
  return getDb()
    .select()
    .from(schema.planItems)
    .orderBy(asc(schema.planItems.sortOrder), asc(schema.planItems.startDate), asc(schema.planItems.id));
}

export async function getSurveyResults() {
  const db = getDb();
  const o = schema.surveyOptions;
  const v = schema.surveyVotes;
  const options = await db
    .select({ id: o.id, title: o.title, domain: o.domain, active: o.active, votes: sql<number>`count(${v.id})::int` })
    .from(o)
    .leftJoin(v, eq(v.optionId, o.id))
    .groupBy(o.id)
    .orderBy(asc(o.sortOrder), asc(o.id));
  const byType = await db
    .select({ type: schema.surveyResponses.respondentType, n: count() })
    .from(schema.surveyResponses)
    .groupBy(schema.surveyResponses.respondentType);
  const total = byType.reduce((acc, r) => acc + r.n, 0);
  return { options, byType: Object.fromEntries(byType.map((r) => [r.type, r.n])) as Record<string, number>, total };
}

export async function getApprovedTutors() {
  return getDb()
    .select({ id: schema.peerTutors.id, fullName: schema.peerTutors.fullName, grade: schema.peerTutors.grade, subject: schema.peerTutors.subject })
    .from(schema.peerTutors)
    .where(eq(schema.peerTutors.status, "approved"))
    .orderBy(asc(schema.peerTutors.fullName));
}

export async function getPeerSessions(limit = 50) {
  const s = schema.peerSessions;
  const t = schema.peerTutors;
  return getDb()
    .select({
      id: s.id,
      subject: s.subject,
      topic: s.topic,
      sessionDate: s.sessionDate,
      durationMinutes: s.durationMinutes,
      beneficiariesCount: s.beneficiariesCount,
      tutorName: t.fullName,
      tutorGrade: t.grade,
    })
    .from(s)
    .leftJoin(t, eq(s.tutorId, t.id))
    .orderBy(desc(s.sessionDate), desc(s.id))
    .limit(limit);
}

export async function getApprovedVolunteers() {
  return getDb()
    .select({ id: schema.volunteers.id, fullName: schema.volunteers.fullName, grade: schema.volunteers.grade, skills: schema.volunteers.skills })
    .from(schema.volunteers)
    .where(eq(schema.volunteers.status, "approved"))
    .orderBy(asc(schema.volunteers.fullName));
}

export async function getHonorRoll() {
  return getDb()
    .select()
    .from(schema.honorRoll)
    .orderBy(desc(schema.honorRoll.weekStart), desc(schema.honorRoll.id))
    .limit(200);
}

export async function getLeaderboard(gameSlug?: string, limit = 20) {
  const s = schema.students;
  const g = schema.gameScores;
  const db = getDb();
  // نقاط الترتيب = النتيجة + مكافأة سرعة الإجابة في كل سؤال
  const hasSpeed = await ensureSpeedColumn();
  const attempts = await db
    .select({ id: s.id, fullName: s.fullName, grade: s.grade, slug: g.gameSlug, score: g.score, bonus: hasSpeed ? g.speedBonus : sql<number>`0` })
    .from(g)
    .innerJoin(s, eq(s.id, g.studentId))
    .where(and(eq(s.active, true), gameSlug ? eq(g.gameSlug, gameSlug) : undefined));
  const bestPerGame = new Map<string, number>(); // studentId|slug -> أفضل نقاط ترتيب
  const info = new Map<number, { fullName: string; grade: string }>();
  for (const a of attempts) {
    info.set(a.id, { fullName: a.fullName, grade: a.grade });
    const k = `${a.id}|${a.slug}`;
    const v = a.score + Number(a.bonus);
    if (v > (bestPerGame.get(k) ?? -1)) bestPerGame.set(k, v);
  }
  const totals = new Map<number, number>();
  for (const [k, v] of bestPerGame) {
    const id = Number(k.split("|")[0]);
    totals.set(id, (totals.get(id) ?? 0) + v);
  }
  const top = [...totals.entries()]
    .map(([id, points]) => ({ id, points, ...info.get(id)! }))
    .sort((a, b) => b.points - a.points || a.fullName.localeCompare(b.fullName, "ar"))
    .slice(0, limit);
  const ids = top.map((t) => t.id);
  const badgeRows = ids.length
    ? await db
        .select({ id: schema.studentBadges.studentId, n: count() })
        .from(schema.studentBadges)
        .where(inArray(schema.studentBadges.studentId, ids))
        .groupBy(schema.studentBadges.studentId)
    : [];
  const bm = new Map(badgeRows.map((b) => [b.id, Number(b.n)]));
  return top.map((t) => ({ id: t.id, fullName: t.fullName, grade: t.grade, points: t.points, badges: bm.get(t.id) ?? 0 }));
}

export async function getStudentProfile(studentId: number) {
  const db = getDb();
  const g = schema.gameScores;
  const [[totals], badges, recent, perGame] = await Promise.all([
    db
      .select({ games: count(), points: sql<number>`coalesce(sum(${g.score}),0)::int` })
      .from(g)
      .where(eq(g.studentId, studentId)),
    db.select().from(schema.studentBadges).where(eq(schema.studentBadges.studentId, studentId)).orderBy(asc(schema.studentBadges.awardedAt)),
    db.select().from(g).where(eq(g.studentId, studentId)).orderBy(desc(g.createdAt)).limit(10),
    db
      .select({ gameSlug: g.gameSlug, best: sql<number>`max(${g.score})::int`, plays: count() })
      .from(g)
      .where(eq(g.studentId, studentId))
      .groupBy(g.gameSlug),
  ]);
  return { totals, badges, recent, perGame };
}

/* ============ الملفات الخارجية ============ */
export async function getDocuments(opts: { publicOnly?: boolean } = {}) {
  await ensureDocumentsTable();
  const d = schema.documents;
  return getDb()
    .select()
    .from(d)
    .where(opts.publicOnly ? eq(d.isPublic, true) : undefined)
    .orderBy(asc(d.sortOrder), desc(d.id));
}

export async function getActivityDocuments(activityId: number, publicOnly = true) {
  await ensureDocumentsTable();
  const d = schema.documents;
  return getDb()
    .select()
    .from(d)
    .where(publicOnly ? and(eq(d.activityId, activityId), eq(d.isPublic, true)) : eq(d.activityId, activityId))
    .orderBy(asc(d.sortOrder), asc(d.id));
}

/** الأنشطة المنشورة مرتبة حسب ترتيب المجالات والأقسام في الخطة ثم التاريخ */
export async function getActivitiesForPrint(ids?: number[]) {
  const a = schema.activities;
  const rows = await getDb()
    .select()
    .from(a)
    .where(eq(a.published, true))
    .orderBy(asc(a.activityDate), asc(a.id));
  return ids?.length ? rows.filter((r) => ids.includes(r.id)) : rows;
}

export async function getPlanProgress() {
  const rows = await getDb()
    .select({ status: schema.planItems.status, n: count() })
    .from(schema.planItems)
    .groupBy(schema.planItems.status);
  const by = Object.fromEntries(rows.map((r) => [r.status, r.n])) as Record<string, number>;
  const total = rows.reduce((s, r) => s + r.n, 0);
  return { total, done: by.done ?? 0, inProgress: by.in_progress ?? 0, planned: by.planned ?? 0 };
}
