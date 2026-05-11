import pg from "pg";
import { env } from "../../config/env.js";

export const pool = new pg.Pool({
  connectionString: env.DATABASE_URL
});

export async function migrateDatabase() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS agent_runs (
      id UUID PRIMARY KEY,
      user_id TEXT NOT NULL,
      input_message TEXT NOT NULL,
      intent TEXT,
      final_answer TEXT,
      confidence NUMERIC(4, 3),
      needs_human_review BOOLEAN DEFAULT FALSE,
      status TEXT NOT NULL,
      error_message TEXT,
      started_at TIMESTAMP NOT NULL DEFAULT NOW(),
      finished_at TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS agent_logs (
      id UUID PRIMARY KEY,
      run_id UUID NOT NULL REFERENCES agent_runs(id),
      node_name TEXT NOT NULL,
      level TEXT NOT NULL,
      message TEXT NOT NULL,
      metadata JSONB,
      duration_ms INTEGER,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS tool_calls (
      id UUID PRIMARY KEY,
      run_id UUID NOT NULL REFERENCES agent_runs(id),
      tool_name TEXT NOT NULL,
      input JSONB NOT NULL,
      output JSONB,
      status TEXT NOT NULL,
      duration_ms INTEGER,
      error_message TEXT,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    );
  `);
}
