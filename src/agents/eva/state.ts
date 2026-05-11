import { Annotation } from "@langchain/langgraph";
import type { AgentRunInput } from "../../schemas/agent-input.schema.js";
import type {
  AgentIntent,
  AgentRunOutput
} from "../../schemas/agent-output.schema.js";
import type { AgentLogEntry, ToolResult } from "./types.js";

export const EvaState = Annotation.Root({
  runId: Annotation<string>(),
  input: Annotation<AgentRunInput>(),
  shortTermContext: Annotation<Record<string, unknown> | null>(),
  intent: Annotation<AgentIntent | null>(),
  intentConfidence: Annotation<number | null>(),
  toolResults: Annotation<ToolResult[]>({
    reducer: (left, right) => left.concat(right),
    default: () => []
  }),
  logs: Annotation<AgentLogEntry[]>({
    reducer: (left, right) => left.concat(right),
    default: () => []
  }),
  answerDraft: Annotation<string | null>(),
  output: Annotation<AgentRunOutput | null>(),
  errors: Annotation<string[]>({
    reducer: (left, right) => left.concat(right),
    default: () => []
  })
});

export type EvaStateType = typeof EvaState.State;
