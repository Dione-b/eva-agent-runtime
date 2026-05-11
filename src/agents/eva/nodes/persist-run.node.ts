import { contextKey, redis } from "../../../infra/redis.js";
import { agentLogRepository } from "../../../repositories/agent-log.repository.js";
import { agentRunRepository } from "../../../repositories/agent-run.repository.js";
import type { EvaStateType } from "../state.js";

export async function persistRunNode(state: EvaStateType) {
  const status = state.errors.length > 0 ? "failed" : "completed";
  try {
    await agentRunRepository.saveRun({
      id: state.runId,
      userId: state.input.userId,
      inputMessage: state.input.message,
      intent: state.output?.intent ?? state.intent,
      finalAnswer: state.output?.answer,
      confidence: state.output?.confidence,
      needsHumanReview: state.output?.needsHumanReview ?? false,
      status,
      errorMessage: state.errors.join("\n") || undefined
    });
    await agentLogRepository.saveLogs(state.runId, state.logs);
    await agentLogRepository.saveToolCalls(
      state.runId,
      state.toolResults.map((item) => item.call)
    );

    if (redis.status === "wait") {
      await redis.connect();
    }
    await redis.set(
      contextKey(state.input.userId),
      JSON.stringify({
        lastRunId: state.runId,
        lastIntent: state.output?.intent ?? state.intent,
        lastMessage: state.input.message,
        lastAnswer: state.output?.answer
      }),
      "EX",
      900
    );

    return {
      logs: [
        {
          nodeName: "persistRunNode",
          level: "info" as const,
          message: "Run persisted successfully"
        }
      ]
    };
  } catch (error) {
    return {
      errors: [error instanceof Error ? error.message : String(error)],
      logs: [
        {
          nodeName: "persistRunNode",
          level: "error" as const,
          message: "Run persistence failed",
          metadata: { error: error instanceof Error ? error.message : String(error) }
        }
      ]
    };
  }
}
