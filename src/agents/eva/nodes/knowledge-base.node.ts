import { queryKnowledgeBase } from "../../../tools/knowledge-base.tool.js";
import type { EvaStateType } from "../state.js";

export async function knowledgeBaseNode(state: EvaStateType) {
  const startedAt = Date.now();
  const input = { query: state.input.message };
  const result = await queryKnowledgeBase(input);

  return {
    toolResults: [
      {
        action: {
          type: "query_knowledge_base" as const,
          status: "simulated" as const,
          target: "internal_kb"
        },
        call: {
          toolName: "queryKnowledgeBase",
          input,
          output: result,
          status: "simulated" as const,
          durationMs: Date.now() - startedAt
        },
        result
      }
    ],
    logs: [
      {
        nodeName: "knowledgeBaseNode",
        level: "info" as const,
        message: "Knowledge base queried"
      }
    ]
  };
}
