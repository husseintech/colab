CREATE TABLE "activities" (
	"id" serial PRIMARY KEY NOT NULL,
	"domain" text NOT NULL,
	"section" text NOT NULL,
	"title" text NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"activity_date" date,
	"image_urls" text[] DEFAULT '{}' NOT NULL,
	"video_urls" text[] DEFAULT '{}' NOT NULL,
	"indicators" text DEFAULT '' NOT NULL,
	"participants_count" integer DEFAULT 0 NOT NULL,
	"published" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "admins" (
	"id" serial PRIMARY KEY NOT NULL,
	"username" text NOT NULL,
	"password_hash" text NOT NULL,
	"full_name" text DEFAULT 'مدير النظام' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "admins_username_unique" UNIQUE("username")
);
--> statement-breakpoint
CREATE TABLE "certificates" (
	"id" serial PRIMARY KEY NOT NULL,
	"serial" text NOT NULL,
	"recipient_name" text NOT NULL,
	"recipient_role" text DEFAULT 'الطالب' NOT NULL,
	"title" text DEFAULT 'شهادة شكر وتقدير' NOT NULL,
	"reason" text DEFAULT '' NOT NULL,
	"template" text DEFAULT 'royal' NOT NULL,
	"issued_at" date NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "certificates_serial_unique" UNIQUE("serial")
);
--> statement-breakpoint
CREATE TABLE "game_scores" (
	"id" serial PRIMARY KEY NOT NULL,
	"student_id" integer NOT NULL,
	"game_slug" text NOT NULL,
	"score" integer NOT NULL,
	"max_score" integer NOT NULL,
	"duration_sec" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "honor_roll" (
	"id" serial PRIMARY KEY NOT NULL,
	"week_label" text NOT NULL,
	"week_start" date,
	"kind" text DEFAULT 'student' NOT NULL,
	"name" text NOT NULL,
	"grade" text DEFAULT '' NOT NULL,
	"reason" text DEFAULT '' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "peer_sessions" (
	"id" serial PRIMARY KEY NOT NULL,
	"tutor_id" integer,
	"subject" text NOT NULL,
	"topic" text DEFAULT '' NOT NULL,
	"beneficiaries" text DEFAULT '' NOT NULL,
	"beneficiaries_count" integer DEFAULT 1 NOT NULL,
	"session_date" date,
	"duration_minutes" integer DEFAULT 40 NOT NULL,
	"notes" text DEFAULT '' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "peer_tutors" (
	"id" serial PRIMARY KEY NOT NULL,
	"full_name" text NOT NULL,
	"grade" text NOT NULL,
	"subject" text NOT NULL,
	"phone" text DEFAULT '' NOT NULL,
	"availability" text DEFAULT '' NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "plan_items" (
	"id" serial PRIMARY KEY NOT NULL,
	"domain" text NOT NULL,
	"section" text DEFAULT '' NOT NULL,
	"activity" text NOT NULL,
	"objective" text DEFAULT '' NOT NULL,
	"responsible" text DEFAULT '' NOT NULL,
	"target_group" text DEFAULT '' NOT NULL,
	"start_date" date,
	"end_date" date,
	"status" text DEFAULT 'planned' NOT NULL,
	"indicators" text DEFAULT '' NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "settings" (
	"key" text PRIMARY KEY NOT NULL,
	"value" text DEFAULT '' NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "shura_submissions" (
	"id" serial PRIMARY KEY NOT NULL,
	"kind" text DEFAULT 'suggestion' NOT NULL,
	"content" text NOT NULL,
	"is_anonymous" boolean DEFAULT true NOT NULL,
	"name" text DEFAULT '' NOT NULL,
	"grade" text DEFAULT '' NOT NULL,
	"tracking_code" text NOT NULL,
	"status" text DEFAULT 'new' NOT NULL,
	"counselor_reply" text DEFAULT '' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "shura_submissions_tracking_code_unique" UNIQUE("tracking_code")
);
--> statement-breakpoint
CREATE TABLE "student_badges" (
	"id" serial PRIMARY KEY NOT NULL,
	"student_id" integer NOT NULL,
	"badge_code" text NOT NULL,
	"awarded_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "students" (
	"id" serial PRIMARY KEY NOT NULL,
	"username" text NOT NULL,
	"password_hash" text NOT NULL,
	"full_name" text NOT NULL,
	"grade" text DEFAULT '' NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "students_username_unique" UNIQUE("username")
);
--> statement-breakpoint
CREATE TABLE "survey_options" (
	"id" serial PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"domain" text DEFAULT 'planning' NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "survey_responses" (
	"id" serial PRIMARY KEY NOT NULL,
	"respondent_type" text NOT NULL,
	"name" text DEFAULT '' NOT NULL,
	"notes" text DEFAULT '' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "survey_votes" (
	"id" serial PRIMARY KEY NOT NULL,
	"response_id" integer NOT NULL,
	"option_id" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "volunteers" (
	"id" serial PRIMARY KEY NOT NULL,
	"full_name" text NOT NULL,
	"grade" text NOT NULL,
	"skills" text DEFAULT '' NOT NULL,
	"phone" text DEFAULT '' NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "game_scores" ADD CONSTRAINT "game_scores_student_id_students_id_fk" FOREIGN KEY ("student_id") REFERENCES "public"."students"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "peer_sessions" ADD CONSTRAINT "peer_sessions_tutor_id_peer_tutors_id_fk" FOREIGN KEY ("tutor_id") REFERENCES "public"."peer_tutors"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "student_badges" ADD CONSTRAINT "student_badges_student_id_students_id_fk" FOREIGN KEY ("student_id") REFERENCES "public"."students"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "survey_votes" ADD CONSTRAINT "survey_votes_response_id_survey_responses_id_fk" FOREIGN KEY ("response_id") REFERENCES "public"."survey_responses"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "survey_votes" ADD CONSTRAINT "survey_votes_option_id_survey_options_id_fk" FOREIGN KEY ("option_id") REFERENCES "public"."survey_options"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "activities_section_idx" ON "activities" USING btree ("section");--> statement-breakpoint
CREATE INDEX "game_scores_student_idx" ON "game_scores" USING btree ("student_id");--> statement-breakpoint
CREATE INDEX "game_scores_game_idx" ON "game_scores" USING btree ("game_slug");--> statement-breakpoint
CREATE UNIQUE INDEX "student_badge_unique" ON "student_badges" USING btree ("student_id","badge_code");--> statement-breakpoint
CREATE INDEX "survey_votes_option_idx" ON "survey_votes" USING btree ("option_id");