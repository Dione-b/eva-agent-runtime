import { AgentRunInputSchema } from "../../../schemas/agent-input.schema.js";
import type { EvaStateType } from "../state.js";

export async function validateInputNode(state: EvaStateType) {
  const parsed = AgentRunInputSchema.safeParse(state.input);

  if (!parsed.success) {
    return {
      errors: [parsed.error.message],
      logs: [
        {
          nodeName: "validateInputNode",
          level: "error" as const,
          message: "Input validation failed",
          metadata: { issues: parsed.error.issues }
        }
      ]
    };
  }

  return {
    input: {
      ...parsed.data,
      message: parsed.data.message.trim()
    },
    logs: [
      {
        nodeName: "validateInputNode",
        level: "info" as const,
        message: "Input validated successfully"
      }
    ]
  };
}
