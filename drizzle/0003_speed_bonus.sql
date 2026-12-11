ALTER TABLE "game_scores" ADD COLUMN IF NOT EXISTS "speed_bonus" integer DEFAULT 0 NOT NULL;
