import { describe, expect, it } from "vitest";
import { classifyIntentHeuristic } from "../agents/eva/nodes/classify-intent.node.js";
import { securityTriageNode } from "../agents/eva/nodes/security-triage.node.js";
import { fallbackNode } from "../agents/eva/nodes/fallback.node.js";
import { validateOutputNode } from "../agents/eva/nodes/validate-output.node.js";
import type { EvaStateType } from "../agents/eva/state.js";

function baseState(overrides: Partial<EvaStateType> = {}): EvaStateType {
  return {
    runId: "run_123",
    input: {
      userId: "user_123",
      message: "Analise este alerta de vulnerabilidade alta.",
      context: { severity: "high", repository: "api-payments" }
    },
    shortTermContext: null,
    intent: null,
    intentConfidence: null,
    toolResults: [],
    logs: [],
    answerDraft: null,
    output: null,
    errors: [],
    ...overrides
  };
}

describe("eva graph behavior", () => {
  it("classifies security alerts as security_triage", () => {
    const result = classifyIntentHeuristic(
      "Analise este alerta: vulnerabilidade alta no pacote express."
    );

    expect(result.intent).toBe("security_triage");
  });

  it("calls security tool when intent is security_triage", async () => {
    const result = await securityTriageNode(
      baseState({ intent: "security_triage", intentConfidence: 0.86 })
    );

    expect(result.toolResults[0]?.action.type).toBe("query_security_api");
  });

  it("returns fallback when intent is uncertain", async () => {
    const result = await fallbackNode();

    expect(result.toolResults[0]?.action.type).toBe("none");
  });

  it("validates output final with Zod", async () => {
    const state = baseState({
      intent: "security_triage",
      intentConfidence: 0.86,
      answerDraft: "Resposta técnica com ação recomendada.",
      toolResults: [
        {
          action: {
            type: "query_security_api",
            status: "simulated",
            target: "security_api"
          },
          call: {
            toolName: "getSecurityFindingDetails",
            input: {},
            status: "simulated"
          },
          result: {}
        }
      ]
    });

    const result = await validateOutputNode(state);
    expect(result.output?.intent).toBe("security_triage");
  });
});
