import type { FastifyInstance } from "fastify";
import { ZodError } from "zod";
import { createEvaGraph, runEvaAgent } from "../agents/eva/graph.js";
import { AgentRunInputSchema } from "../schemas/agent-input.schema.js";
import { RunIdParamSchema } from "../schemas/common.schema.js";
import { agentLogRepository } from "../repositories/agent-log.repository.js";
import { agentRunRepository } from "../repositories/agent-run.repository.js";

export async function agentRoutes(app: FastifyInstance) {
  app.post("/agents/eva/run", async (request, reply) => {
    try {
      const input = AgentRunInputSchema.parse(request.body);
      return await runEvaAgent(input);
    } catch (error) {
      if (error instanceof ZodError) {
        return reply.status(400).send({
          error: "VALIDATION_ERROR",
          issues: error.issues
        });
      }
      request.log.error({ error }, "Agent execution failed");
      return reply.status(500).send({ error: "AGENT_EXECUTION_FAILED" });
    }
  });

  app.get("/agents/eva/runs/:runId", async (request, reply) => {
    const params = RunIdParamSchema.safeParse(request.params);
    if (!params.success) {
      return reply.status(400).send({ error: "INVALID_RUN_ID" });
    }
    const run = await agentRunRepository.findRun(params.data.runId);
    return run ?? reply.status(404).send({ error: "RUN_NOT_FOUND" });
  });

  app.get("/agents/eva/runs/:runId/logs", async (request, reply) => {
    const params = RunIdParamSchema.safeParse(request.params);
    if (!params.success) {
      return reply.status(400).send({ error: "INVALID_RUN_ID" });
    }
    const logs = await agentLogRepository.findLogs(params.data.runId);
    return { runId: params.data.runId, logs };
  });

  app.get("/agents/eva/graph/check", async () => {
    createEvaGraph();
    return { status: "ok" };
  });
}
