import {
  AgentRunOutputSchema,
  type AgentAction
} from "../../../schemas/agent-output.schema.js";
import type { EvaStateType } from "../state.js";

export async function validateOutputNode(state: EvaStateType) {
  const actions = state.toolResults.map((item) => item.action) as AgentAction[];
  const output = {
    runId: state.runId,
    intent: state.intent ?? "fallback",
    answer:
      state.answerDraft ??
      "Não foi possível gerar uma resposta confiável com os dados disponíveis.",
    actions,
    confidence: state.intentConfidence ?? 0.3,
    needsHumanReview:
      state.intent === "security_triage" &&
      (state.input.context?.severity === "high" ||
        state.input.context?.severity === "critical")
  };

  const parsed = AgentRunOutputSchema.safeParse(output);
  if (parsed.success) {
    return {
      output: parsed.data,
      logs: [
        {
          nodeName: "validateOutputNode",
          level: "info" as const,
          message: "Output validated successfully"
        }
      ]
    };
  }

  const fallback = AgentRunOutputSchema.parse({
    runId: state.runId,
    intent: "fallback",
    answer:
      "Não foi possível validar a resposta final. A execução exige revisão humana.",
    actions: [{ type: "none", status: "skipped", target: "none" }],
    confidence: 0.2,
    needsHumanReview: true
  });

  return {
    output: fallback,
    errors: [parsed.error.message],
    logs: [
      {
        nodeName: "validateOutputNode",
        level: "error" as const,
        message: "Output validation failed",
        metadata: { issues: parsed.error.issues }
      }
    ]
  };
}
