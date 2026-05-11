import { queryKnowledgeBase } from "../../../tools/knowledge-base.tool.js";
import { getSecurityFindingDetails } from "../../../tools/security-api.tool.js";
import type { ToolResult } from "../types.js";
import type { EvaStateType } from "../state.js";

export async function securityTriageNode(state: EvaStateType) {
  const startedAt = Date.now();
  const input = {
    repository: state.input.context?.repository,
    severity: state.input.context?.severity
  };
  const securityResult = await getSecurityFindingDetails(input);
  const kbResult = await queryKnowledgeBase({ query: state.input.message });

  const toolResults: ToolResult[] = [
    {
      action: {
        type: "query_security_api",
        status: "simulated",
        target: "security_api"
      },
      call: {
        toolName: "getSecurityFindingDetails",
        input,
        output: securityResult,
        status: "simulated",
        durationMs: Date.now() - startedAt
      },
      result: securityResult
    },
    {
      action: {
        type: "query_knowledge_base",
        status: "simulated",
        target: "internal_kb"
      },
      call: {
        toolName: "queryKnowledgeBase",
        input: { query: state.input.message },
        output: kbResult,
        status: "simulated",
        durationMs: Date.now() - startedAt
      },
      result: kbResult
    }
  ];

  return {
    toolResults,
    logs: [
      {
        nodeName: "securityTriageNode",
        level: "info" as const,
        message: "Security triage tools executed",
        metadata: { toolCount: toolResults.length }
      }
    ]
  };
}
