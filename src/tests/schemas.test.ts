import { describe, expect, it } from "vitest";
import { AgentRunInputSchema } from "../schemas/agent-input.schema.js";
import { AgentRunOutputSchema } from "../schemas/agent-output.schema.js";

describe("agent schemas", () => {
  it("validates a correct input", () => {
    const parsed = AgentRunInputSchema.parse({
      userId: "user_123",
      message: "Analise vulnerabilidade alta no pacote express.",
      context: { severity: "high", repository: "api-payments" }
    });

    expect(parsed.userId).toBe("user_123");
  });

  it("rejects empty messages", () => {
    expect(() =>
      AgentRunInputSchema.parse({ userId: "user_123", message: "" })
    ).toThrow();
  });

  it("validates final output", () => {
    const parsed = AgentRunOutputSchema.parse({
      runId: "run_123",
      intent: "security_triage",
      answer: "Resposta final validada.",
      actions: [
        {
          type: "query_security_api",
          status: "simulated",
          target: "security_api"
        }
      ],
      confidence: 0.86,
      needsHumanReview: true
    });

    expect(parsed.needsHumanReview).toBe(true);
  });
});
