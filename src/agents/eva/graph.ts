import { randomUUID } from "node:crypto";
import { END, START, StateGraph } from "@langchain/langgraph";
import {
  AgentIntentSchema,
  type AgentRunOutput
} from "../../schemas/agent-output.schema.js";
import type { AgentRunInput } from "../../schemas/agent-input.schema.js";
import { azureDevOpsLookupNode } from "./nodes/azure-devops-lookup.node.js";
import { classifyIntentNode } from "./nodes/classify-intent.node.js";
import { fallbackNode } from "./nodes/fallback.node.js";
import { generateAnswerNode } from "./nodes/generate-answer.node.js";
import { knowledgeBaseNode } from "./nodes/knowledge-base.node.js";
import { loadContextNode } from "./nodes/load-context.node.js";
import { persistRunNode } from "./nodes/persist-run.node.js";
import { securityTriageNode } from "./nodes/security-triage.node.js";
import { validateInputNode } from "./nodes/validate-input.node.js";
import { validateOutputNode } from "./nodes/validate-output.node.js";
import { EvaState, type EvaStateType } from "./state.js";

function routeByIntent(state: EvaStateType) {
  const parsed = AgentIntentSchema.safeParse(state.intent);
  if (!parsed.success) {
    return "fallbackNode";
  }
  return {
    security_triage: "securityTriageNode",
    azure_devops_lookup: "azureDevOpsLookupNode",
    knowledge_base_question: "knowledgeBaseNode",
    general_question: "fallbackNode",
    fallback: "fallbackNode"
  }[parsed.data];
}

export function createEvaGraph() {
  return new StateGraph(EvaState)
    .addNode("validateInputNode", validateInputNode)
    .addNode("loadContextNode", loadContextNode)
    .addNode("classifyIntentNode", classifyIntentNode)
    .addNode("securityTriageNode", securityTriageNode)
    .addNode("azureDevOpsLookupNode", azureDevOpsLookupNode)
    .addNode("knowledgeBaseNode", knowledgeBaseNode)
    .addNode("fallbackNode", fallbackNode)
    .addNode("generateAnswerNode", generateAnswerNode)
    .addNode("validateOutputNode", validateOutputNode)
    .addNode("persistRunNode", persistRunNode)
    .addEdge(START, "validateInputNode")
    .addEdge("validateInputNode", "loadContextNode")
    .addEdge("loadContextNode", "classifyIntentNode")
    .addConditionalEdges("classifyIntentNode", routeByIntent)
    .addEdge("securityTriageNode", "generateAnswerNode")
    .addEdge("azureDevOpsLookupNode", "generateAnswerNode")
    .addEdge("knowledgeBaseNode", "generateAnswerNode")
    .addEdge("fallbackNode", "generateAnswerNode")
    .addEdge("generateAnswerNode", "validateOutputNode")
    .addEdge("validateOutputNode", "persistRunNode")
    .addEdge("persistRunNode", END)
    .compile();
}

export async function runEvaAgent(input: AgentRunInput): Promise<AgentRunOutput> {
  const runId = randomUUID();
  const graph = createEvaGraph();
  const finalState = await graph.invoke({
    runId,
    input,
    shortTermContext: null,
    intent: null,
    intentConfidence: null,
    answerDraft: null,
    output: null
  });

  if (!finalState.output) {
    throw new Error("Agent graph finished without a validated output");
  }
  return finalState.output;
}
