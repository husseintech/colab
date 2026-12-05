-- جداول مختبر التكنولوجيا (تُنشأ تلقائياً أيضاً من src/lib/lab/server.ts)
CREATE TABLE IF NOT EXISTS "lab_groups" ("id" serial PRIMARY KEY NOT NULL, "code" text NOT NULL UNIQUE, "name" text NOT NULL, "created_at" timestamp with time zone DEFAULT now() NOT NULL);
CREATE TABLE IF NOT EXISTS "lab_members" ("id" serial PRIMARY KEY NOT NULL, "group_id" integer NOT NULL REFERENCES "lab_groups"("id") ON DELETE cascade, "student_id" integer NOT NULL REFERENCES "students"("id") ON DELETE cascade, "joined_at" timestamp with time zone DEFAULT now() NOT NULL);
CREATE UNIQUE INDEX IF NOT EXISTS "lab_member_unique" ON "lab_members" ("group_id","student_id");
CREATE TABLE IF NOT EXISTS "lab_entries" ("id" serial PRIMARY KEY NOT NULL, "group_id" integer NOT NULL REFERENCES "lab_groups"("id") ON DELETE cascade, "activity" text NOT NULL, "key" text NOT NULL, "value" text NOT NULL, "student_id" integer NOT NULL REFERENCES "students"("id") ON DELETE cascade, "updated_at" timestamp with time zone DEFAULT now() NOT NULL);
CREATE UNIQUE INDEX IF NOT EXISTS "lab_entry_unique" ON "lab_entries" ("group_id","activity","key");
