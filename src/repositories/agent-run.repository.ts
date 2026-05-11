import { pool } from "../infra/db/client.js";

export type SaveRunInput = {
  id: string;
  userId: string;
  inputMessage: string;
  intent?: string | null;
  finalAnswer?: string;
  confidence?: number;
  needsHumanReview: boolean;
  status: string;
  errorMessage?: string;
};

export const agentRunRepository = {
  async saveRun(input: SaveRunInput) {
    await pool.query(
      `
      INSERT INTO agent_runs (
        id, user_id, input_message, intent, final_answer, confidence,
        needs_human_review, status, error_message, finished_at
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, NOW())
      ON CONFLICT (id) DO UPDATE SET
        intent = EXCLUDED.intent,
        final_answer = EXCLUDED.final_answer,
        confidence = EXCLUDED.confidence,
        needs_human_review = EXCLUDED.needs_human_review,
        status = EXCLUDED.status,
        error_message = EXCLUDED.error_message,
        finished_at = NOW()
      `,
      [
        input.id,
        input.userId,
        input.inputMessage,
        input.intent,
        input.finalAnswer,
        input.confidence,
        input.needsHumanReview,
        input.status,
        input.errorMessage
      ]
    );
  },

  async findRun(runId: string) {
    const result = await pool.query(
      `
      SELECT
        id,
        user_id AS "userId",
        input_message AS "inputMessage",
        intent,
        final_answer AS "finalAnswer",
        confidence::float AS confidence,
        needs_human_review AS "needsHumanReview",
        status,
        error_message AS "errorMessage",
        started_at AS "startedAt",
        finished_at AS "finishedAt"
      FROM agent_runs
      WHERE id = $1
      `,
      [runId]
    );
    return result.rows[0] as Record<string, unknown> | undefined;
  }
};
