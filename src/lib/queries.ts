import "server-only";
import { and, asc, count, countDistinct, desc, eq, sql, sum } from "drizzle-orm";
import { getDb, schema } from "@/db";

export const SETTING_KEYS = [
  "documentary_url",
  "hero_title",
  "hero_subtitle",
  "intro_text",
  "goals",
  "survey_open",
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
    db.select({ n: sum(schema.activities.participantsCount) }).from(schema.activities),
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
  const best = db
    .select({
      studentId: g.studentId,
      gameSlug: g.gameSlug,
      best: sql<number>`max(${g.score})`.as("best"),
    })
    .from(g)
    .where(gameSlug ? eq(g.gameSlug, gameSlug) : undefined)
    .groupBy(g.studentId, g.gameSlug)
    .as("best");
  const rows = await db
    .select({
      id: s.id,
      fullName: s.fullName,
      grade: s.grade,
      points: sql<number>`sum(${best.best})::int`,
      badges: sql<number>`(select count(*)::int from ${schema.studentBadges} sb where sb.student_id = ${s.id})`,
    })
    .from(best)
    .innerJoin(s, eq(s.id, best.studentId))
    .where(eq(s.active, true))
    .groupBy(s.id)
    .orderBy(desc(sql`sum(${best.best})`), asc(s.fullName))
    .limit(limit);
  return rows;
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
