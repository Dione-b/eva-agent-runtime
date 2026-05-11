import { contextKey, redis } from "../../../infra/redis.js";
import type { EvaStateType } from "../state.js";

export async function loadContextNode(state: EvaStateType) {
  try {
    if (redis.status === "wait") {
      await redis.connect();
    }
    const raw = await redis.get(contextKey(state.input.userId));
    return {
      shortTermContext: raw ? (JSON.parse(raw) as Record<string, unknown>) : null,
      logs: [
        {
          nodeName: "loadContextNode",
          level: "info" as const,
          message: "Short-term context loaded",
          metadata: { found: Boolean(raw) }
        }
      ]
    };
  } catch (error) {
    return {
      shortTermContext: null,
      logs: [
        {
          nodeName: "loadContextNode",
          level: "warn" as const,
          message: "Short-term context unavailable",
          metadata: { error: error instanceof Error ? error.message : String(error) }
        }
      ]
    };
  }
}
