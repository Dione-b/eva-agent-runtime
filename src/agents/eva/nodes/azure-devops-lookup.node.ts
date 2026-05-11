import { searchAzureDevOpsWorkItems } from "../../../tools/azure-devops.tool.js";
import type { EvaStateType } from "../state.js";

export async function azureDevOpsLookupNode(state: EvaStateType) {
  const startedAt = Date.now();
  const input = {
    repository: state.input.context?.repository,
    query: state.input.message
  };
  const result = await searchAzureDevOpsWorkItems(input);

  return {
    toolResults: [
      {
        action: {
          type: "search_ticket" as const,
          status: "simulated" as const,
          target: "azure_devops"
        },
        call: {
          toolName: "searchAzureDevOpsWorkItems",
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
        nodeName: "azureDevOpsLookupNode",
        level: "info" as const,
        message: "Azure DevOps lookup executed"
      }
    ]
  };
}
