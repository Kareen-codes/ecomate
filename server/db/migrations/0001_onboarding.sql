CREATE TYPE role AS ENUM ('USER', 'ADMIN');--> statement-breakpoint
CREATE TYPE arm AS ENUM ('A', 'B', 'C');--> statement-breakpoint
CREATE TYPE phase AS ENUM ('ACTIVE', 'FOLLOW_UP');--> statement-breakpoint
CREATE TYPE survey_phase AS ENUM ('BASELINE', 'END', 'FOLLOW_UP');--> statement-breakpoint
CREATE TYPE reward_type AS ENUM ('AIRTIME', 'DATA', 'VOUCHER', 'GIFT_CARD');--> statement-breakpoint
CREATE TYPE event_name AS ENUM (
  'consent_accepted', 'arm_assigned', 'survey_submitted', 'session_started',
  'guide_viewed', 'submission_created', 'submission_reviewed', 'submission_audited',
  'ecopoints_credited', 'challenge_joined', 'challenge_completed', 'reward_redeemed',
  'listing_created', 'listing_verified', 'bid_placed', 'handover_confirmed'
);--> statement-breakpoint

CREATE TABLE users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  clerk_id text NOT NULL UNIQUE,
  email text NOT NULL,
  display_name text,
  role role NOT NULL DEFAULT 'USER',
  arm arm,
  balance integer NOT NULL DEFAULT 0 CHECK (balance >= 0),
  held integer NOT NULL DEFAULT 0 CHECK (held >= 0 AND held <= balance),
  reward_preferences reward_type[],
  onboarded_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);--> statement-breakpoint
CREATE UNIQUE INDEX users_display_name_lower_unique ON users (lower(display_name)) WHERE display_name IS NOT NULL;--> statement-breakpoint

CREATE TABLE consents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE REFERENCES users(id) ON DELETE RESTRICT,
  text_version text NOT NULL,
  accepted_at timestamptz NOT NULL DEFAULT now()
);--> statement-breakpoint

CREATE TABLE study_settings (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  phase phase NOT NULL DEFAULT 'ACTIVE',
  study_start date NOT NULL DEFAULT CURRENT_DATE,
  open_survey survey_phase
);--> statement-breakpoint
INSERT INTO study_settings (id, phase) VALUES (1, 'ACTIVE');--> statement-breakpoint

CREATE TABLE survey_responses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  phase survey_phase NOT NULL,
  answers jsonb NOT NULL,
  attitude_score numeric NOT NULL,
  knowledge_score numeric NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT survey_responses_user_phase_unique UNIQUE (user_id, phase)
);--> statement-breakpoint
CREATE INDEX survey_responses_phase_created_at_idx ON survey_responses (phase, created_at);--> statement-breakpoint

CREATE TABLE research_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  arm arm,
  phase phase NOT NULL,
  name event_name NOT NULL,
  payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);--> statement-breakpoint
CREATE INDEX research_events_name_created_at_idx ON research_events (name, created_at);--> statement-breakpoint

CREATE FUNCTION prevent_research_event_mutation() RETURNS trigger AS $$
BEGIN
  RAISE EXCEPTION 'research_events is append-only';
END;
$$ LANGUAGE plpgsql;--> statement-breakpoint
CREATE TRIGGER research_events_append_only
  BEFORE UPDATE OR DELETE ON research_events
  FOR EACH ROW EXECUTE FUNCTION prevent_research_event_mutation();