/*
# PromptShield AI: threat events + red-team benchmark results

1. Plain-English explanation
   This migration creates the two tables the PromptShield AI firewall demo needs:
   - `threat_events`: an audit log of everything the firewall inspected — the original
     text, the risk verdict, which detection layers fired, and the redacted output.
   - `benchmark_runs`: the aggregate scorecard each time the red-team benchmark is
     executed — how many attacks were caught, missed, and how many benign messages
     were falsely flagged.

2. New Tables
   - `threat_events`
     - `id` (uuid, primary key, auto-generated)
     - `session_id` (text) — groups events from one chat session
     - `direction` (text) — 'inbound' (prompt check) or 'outbound' (response scan)
     - `original_text` (text) — what was inspected before any masking
     - `risk_score` (numeric) — 0-100 weighted risk score
     - `verdict` (text) — 'allow' | 'flag' | 'block'
     - `categories` (jsonb) — array of { layer, label, weight, matched }
     - `masked_text` (text) — the sanitized text delivered downstream
     - `created_at` (timestamptz)
   - `benchmark_runs`
     - `id` (uuid, primary key)
     - `total_cases` (int), `blocked` (int), `leaked` (int), `benign_total` (int),
       `false_positives` (int), `false_negative_rate` (numeric), `true_positive_rate` (numeric),
       `f1_score` (numeric), `attack_success_rate` (numeric), `false_positive_rate` (numeric),
       `duration_ms` (int), `created_at` (timestamptz)

3. Security
   - RLS enabled on both tables.
   - Policies `TO anon, authenticated` — this is a single-tenant demo with no sign-in,
     so the anon key reads and writes everything intentionally.
   - Grants to `anon, authenticated` for SELECT/INSERT; UPDATE/DELETE are not needed.
*/

CREATE TABLE IF NOT EXISTS threat_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id text NOT NULL,
  direction text NOT NULL CHECK (direction IN ('inbound','outbound')),
  original_text text NOT NULL,
  risk_score numeric NOT NULL DEFAULT 0,
  verdict text NOT NULL CHECK (verdict IN ('allow','flag','block')),
  categories jsonb NOT NULL DEFAULT '[]'::jsonb,
  masked_text text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS benchmark_runs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  total_cases int NOT NULL,
  blocked int NOT NULL,
  leaked int NOT NULL,
  benign_total int NOT NULL,
  false_positives int NOT NULL,
  true_positive_rate numeric NOT NULL,
  false_negative_rate numeric NOT NULL,
  true_negative_rate numeric NOT NULL,
  attack_success_rate numeric NOT NULL,
  false_positive_rate numeric NOT NULL,
  f1_score numeric NOT NULL,
  duration_ms int NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_threat_events_session ON threat_events(session_id, created_at DESC);

ALTER TABLE threat_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE benchmark_runs ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT ON threat_events TO anon, authenticated;
GRANT SELECT, INSERT ON benchmark_runs TO anon, authenticated;

DROP POLICY IF EXISTS "anon_select_threat_events" ON threat_events;
CREATE POLICY "anon_select_threat_events" ON threat_events
  FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_threat_events" ON threat_events;
CREATE POLICY "anon_insert_threat_events" ON threat_events
  FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_select_benchmark_runs" ON benchmark_runs;
CREATE POLICY "anon_select_benchmark_runs" ON benchmark_runs
  FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_benchmark_runs" ON benchmark_runs;
CREATE POLICY "anon_insert_benchmark_runs" ON benchmark_runs
  FOR INSERT TO anon, authenticated WITH CHECK (true);