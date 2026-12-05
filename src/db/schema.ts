import {
  pgTable,
  serial,
  text,
  integer,
  boolean,
  timestamp,
  date,
  uniqueIndex,
  index,
  jsonb,
} from "drizzle-orm/pg-core";

/* ============ الإدارة ============ */
export const admins = pgTable("admins", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  fullName: text("full_name").notNull().default("مدير النظام"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

/* ============ إعدادات عامة (فيديو وثائقي، نصوص تعريفية...) ============ */
export const settings = pgTable("settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull().default(""),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

/* ============ الأنشطة الموثقة (سجل الإنجاز) ============ */
export const activities = pgTable(
  "activities",
  {
    id: serial("id").primaryKey(),
    domain: text("domain").notNull(), // planning | achievement | social | environment
    section: text("section").notNull(), // أحد الأقسام العشرة
    title: text("title").notNull(),
    description: text("description").notNull().default(""),
    activityDate: date("activity_date"),
    imageUrls: text("image_urls").array().notNull().default([]),
    videoUrls: text("video_urls").array().notNull().default([]),
    indicators: text("indicators").notNull().default(""), // مؤشرات الإنجاز (سطر لكل مؤشر)
    participantsCount: integer("participants_count").notNull().default(0),
    published: boolean("published").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("activities_section_idx").on(t.section)],
);

/* ============ الخطة الإجرائية الزمنية (بوابة تعاون) ============ */
export const planItems = pgTable("plan_items", {
  id: serial("id").primaryKey(),
  domain: text("domain").notNull(),
  section: text("section").notNull().default(""),
  activity: text("activity").notNull(),
  objective: text("objective").notNull().default(""),
  responsible: text("responsible").notNull().default(""),
  targetGroup: text("target_group").notNull().default(""),
  startDate: date("start_date"),
  endDate: date("end_date"),
  status: text("status").notNull().default("planned"), // planned | in_progress | done
  indicators: text("indicators").notNull().default(""),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

/* ============ استفتاء الشراكة المدرسية ============ */
export const surveyOptions = pgTable("survey_options", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  domain: text("domain").notNull().default("planning"),
  active: boolean("active").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const surveyResponses = pgTable("survey_responses", {
  id: serial("id").primaryKey(),
  respondentType: text("respondent_type").notNull(), // teacher | counselor | student | parent
  name: text("name").notNull().default(""),
  notes: text("notes").notNull().default(""),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const surveyVotes = pgTable(
  "survey_votes",
  {
    id: serial("id").primaryKey(),
    responseId: integer("response_id")
      .notNull()
      .references(() => surveyResponses.id, { onDelete: "cascade" }),
    optionId: integer("option_id")
      .notNull()
      .references(() => surveyOptions.id, { onDelete: "cascade" }),
  },
  (t) => [index("survey_votes_option_idx").on(t.optionId)],
);

/* ============ أقران العطاء ============ */
export const peerTutors = pgTable("peer_tutors", {
  id: serial("id").primaryKey(),
  fullName: text("full_name").notNull(),
  grade: text("grade").notNull(),
  subject: text("subject").notNull(),
  phone: text("phone").notNull().default(""),
  availability: text("availability").notNull().default(""),
  status: text("status").notNull().default("pending"), // pending | approved | rejected
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const peerSessions = pgTable("peer_sessions", {
  id: serial("id").primaryKey(),
  tutorId: integer("tutor_id").references(() => peerTutors.id, { onDelete: "set null" }),
  subject: text("subject").notNull(),
  topic: text("topic").notNull().default(""),
  beneficiaries: text("beneficiaries").notNull().default(""),
  beneficiariesCount: integer("beneficiaries_count").notNull().default(1),
  sessionDate: date("session_date"),
  durationMinutes: integer("duration_minutes").notNull().default(40),
  notes: text("notes").notNull().default(""),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

/* ============ فريق المنصور التطوعي ============ */
export const volunteers = pgTable("volunteers", {
  id: serial("id").primaryKey(),
  fullName: text("full_name").notNull(),
  grade: text("grade").notNull(),
  skills: text("skills").notNull().default(""),
  phone: text("phone").notNull().default(""),
  status: text("status").notNull().default("pending"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

/* ============ منبر الشورى الطلابي ============ */
export const shuraSubmissions = pgTable("shura_submissions", {
  id: serial("id").primaryKey(),
  kind: text("kind").notNull().default("suggestion"), // suggestion | conflict | concern
  content: text("content").notNull(),
  isAnonymous: boolean("is_anonymous").notNull().default(true),
  name: text("name").notNull().default(""),
  grade: text("grade").notNull().default(""),
  trackingCode: text("tracking_code").notNull().unique(),
  status: text("status").notNull().default("new"), // new | in_review | resolved
  counselorReply: text("counselor_reply").notNull().default(""),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

/* ============ لوحة شرف التعاون (فرسان التعاون) ============ */
export const honorRoll = pgTable("honor_roll", {
  id: serial("id").primaryKey(),
  weekLabel: text("week_label").notNull(),
  weekStart: date("week_start"),
  kind: text("kind").notNull().default("student"), // student | class
  name: text("name").notNull(),
  grade: text("grade").notNull().default(""),
  reason: text("reason").notNull().default(""),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

/* ============ الشهادات ============ */
export const certificates = pgTable("certificates", {
  id: serial("id").primaryKey(),
  serial: text("serial").notNull().unique(),
  recipientName: text("recipient_name").notNull(),
  recipientRole: text("recipient_role").notNull().default("الطالب"),
  title: text("title").notNull().default("شهادة شكر وتقدير"),
  reason: text("reason").notNull().default(""),
  template: text("template").notNull().default("royal"),
  issuedAt: date("issued_at").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

/* ============ حسابات الطلبة والألعاب ============ */
export const students = pgTable("students", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(), // الرقم المدرسي
  passwordHash: text("password_hash").notNull(),
  fullName: text("full_name").notNull(),
  grade: text("grade").notNull().default(""),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const gameScores = pgTable(
  "game_scores",
  {
    id: serial("id").primaryKey(),
    studentId: integer("student_id")
      .notNull()
      .references(() => students.id, { onDelete: "cascade" }),
    gameSlug: text("game_slug").notNull(),
    score: integer("score").notNull(),
    maxScore: integer("max_score").notNull(),
    durationSec: integer("duration_sec").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("game_scores_student_idx").on(t.studentId), index("game_scores_game_idx").on(t.gameSlug)],
);

export const studentBadges = pgTable(
  "student_badges",
  {
    id: serial("id").primaryKey(),
    studentId: integer("student_id")
      .notNull()
      .references(() => students.id, { onDelete: "cascade" }),
    badgeCode: text("badge_code").notNull(),
    awardedAt: timestamp("awarded_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [uniqueIndex("student_badge_unique").on(t.studentId, t.badgeCode)],
);

/* ============ غرف الألعاب الجماعية المباشرة ============ */
export type RoomQuestion = { q: string; options: string[]; answer: number; subject: string };

export const gameRooms = pgTable(
  "game_rooms",
  {
    id: serial("id").primaryKey(),
    code: text("code").notNull().unique(), // رمز الدخول (5 أرقام)
    title: text("title").notNull(),
    kind: text("kind").notNull().default("race"), // race سباق فردي | teams فرق متنافسة | coop تحدي تعاوني
    subject: text("subject").notNull().default("mixed"),
    grade: text("grade").notNull().default(""), // فارغ = كل الصفوف
    secondsPerQ: integer("seconds_per_q").notNull().default(20),
    questions: jsonb("questions").$type<RoomQuestion[]>().notNull(),
    startAt: timestamp("start_at", { withTimezone: true }).notNull(),
    cancelled: boolean("cancelled").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("game_rooms_start_idx").on(t.startAt)],
);

export const roomPlayers = pgTable(
  "room_players",
  {
    id: serial("id").primaryKey(),
    roomId: integer("room_id")
      .notNull()
      .references(() => gameRooms.id, { onDelete: "cascade" }),
    studentId: integer("student_id")
      .notNull()
      .references(() => students.id, { onDelete: "cascade" }),
    team: integer("team").notNull().default(0),
    joinedAt: timestamp("joined_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [uniqueIndex("room_player_unique").on(t.roomId, t.studentId)],
);

export const roomAnswers = pgTable(
  "room_answers",
  {
    id: serial("id").primaryKey(),
    roomId: integer("room_id")
      .notNull()
      .references(() => gameRooms.id, { onDelete: "cascade" }),
    studentId: integer("student_id")
      .notNull()
      .references(() => students.id, { onDelete: "cascade" }),
    qIndex: integer("q_index").notNull(),
    choice: integer("choice").notNull(),
    correct: boolean("correct").notNull(),
    points: integer("points").notNull().default(0),
    answeredMs: integer("answered_ms").notNull().default(0), // زمن الإجابة من بداية السؤال
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [uniqueIndex("room_answer_unique").on(t.roomId, t.studentId, t.qIndex), index("room_answers_room_idx").on(t.roomId)],
);

/* ============ الملفات الخارجية (الخطة، تقارير، وثائق) — تدخل في المجلة ومعرض الإنجاز ============ */
export const documents = pgTable(
  "documents",
  {
    id: serial("id").primaryKey(),
    title: text("title").notNull(),
    description: text("description").notNull().default(""),
    kind: text("kind").notNull().default("other"), // plan | report | attendance | letter | image | other
    url: text("url").notNull(),
    mimeType: text("mime_type").notNull().default(""),
    sizeBytes: integer("size_bytes").notNull().default(0),
    activityId: integer("activity_id").references(() => activities.id, { onDelete: "set null" }),
    placement: text("placement").notNull().default("appendix"), // after_intro | activity | appendix | none
    isPublic: boolean("is_public").notNull().default(false), // يظهر في معرض الإنجاز للرقابة
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("documents_activity_idx").on(t.activityId)],
);

/* ============ مختبر التكنولوجيا التعاوني ============ */
export const labGroups = pgTable("lab_groups", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(),
  name: text("name").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const labMembers = pgTable(
  "lab_members",
  {
    id: serial("id").primaryKey(),
    groupId: integer("group_id").notNull().references(() => labGroups.id, { onDelete: "cascade" }),
    studentId: integer("student_id").notNull().references(() => students.id, { onDelete: "cascade" }),
    joinedAt: timestamp("joined_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [uniqueIndex("lab_member_unique").on(t.groupId, t.studentId)],
);

/** كل خطوة/تجربة/تقرير = صف مستقل، فلا يمحو عضو عمل زميله */
export const labEntries = pgTable(
  "lab_entries",
  {
    id: serial("id").primaryKey(),
    groupId: integer("group_id").notNull().references(() => labGroups.id, { onDelete: "cascade" }),
    activity: text("activity").notNull(),
    key: text("key").notNull(),
    value: text("value").notNull(),
    studentId: integer("student_id").notNull().references(() => students.id, { onDelete: "cascade" }),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [uniqueIndex("lab_entry_unique").on(t.groupId, t.activity, t.key)],
);
