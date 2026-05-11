import { randomUUID } from "node:crypto";
import { describe, expect, it } from "vitest";
import { pool, migrateDatabase } from "../infra/db/client.js";
import { redis, contextKey } from "../infra/redis.js";
import { agentRunRepository } from "../repositories/agent-run.repository.js";

const hasIntegrationServices = process.env.RUN_INTEGRATION_TESTS === "true";

describe.skipIf(!hasIntegrationServices)("database and redis integration", () => {
  it("persists a run in Postgres", async () => {
    await migrateDatabase();
    const id = randomUUID();
    await agentRunRepository.saveRun({
      id,
      userId: "user_123",
      inputMessage: "mensagem de teste",
      intent: "fallback",
      finalAnswer: "resposta de teste",
      confidence: 0.5,
      needsHumanReview: false,
      status: "completed"
    });

    const row = await agentRunRepository.findRun(id);
    expect(row?.id).toBe(id);
    await pool.end();
  });

  it("saves temporary context in Redis", async () => {
    if (redis.status === "wait") {
      await redis.connect();
    }
    await redis.set(contextKey("user_123"), JSON.stringify({ lastRunId: "run" }), "EX", 900);
    const raw = await redis.get(contextKey("user_123"));
    expect(raw).toContain("lastRunId");
    await redis.quit();
  });
});
