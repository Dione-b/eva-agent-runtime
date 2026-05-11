import { randomUUID } from "node:crypto";
import { pool } from "../infra/db/client.js";
import type { AgentLogEntry, ToolCallRecord } from "../agents/eva/types.js";

export const agentLogRepository = {
  async saveLogs(runId: string, logs: AgentLogEntry[]) {
    for (const log of logs) {
      await pool.query(
        `
        INSERT INTO agent_logs (
          id, run_id, node_name, level, message, metadata, duration_ms
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7)
        `,
        [
          randomUUID(),
          runId,
          log.nodeName,
          log.level,
          log.message,
          log.metadata ?? null,
          log.durationMs ?? null
        ]
      );
    }
  },

  async saveToolCalls(runId: string, toolCalls: ToolCallRecord[]) {
    for (const call of toolCalls) {
      await pool.query(
        `
        INSERT INTO tool_calls (
          id, run_id, tool_name, input, output, status, duration_ms, error_message
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        `,
        [
          randomUUID(),
          runId,
          call.toolName,
          call.input,
          call.output ?? null,
          call.status,
          call.durationMs ?? null,
          call.errorMessage ?? null
        ]
      );
    }
  },

  async findLogs(runId: string) {
    const result = await pool.query(
      `
      SELECT
        node_name AS "nodeName",
        level,
        message,
        duration_ms AS "durationMs",
        metadata,
        created_at AS "createdAt"
      FROM agent_logs
      WHERE run_id = $1
      ORDER BY created_at ASC
      `,
      [runId]
    );
    return result.rows as Record<string, unknown>[];
  }
};
