import type { AgentRunInput } from "../../schemas/agent-input.schema.js";
import type {
  AgentAction,
  AgentIntent,
  AgentRunOutput
} from "../../schemas/agent-output.schema.js";

export type AgentLogEntry = {
  nodeName: string;
  level: "info" | "warn" | "error";
  message: string;
  metadata?: Record<string, unknown>;
  durationMs?: number;
};

export type ToolCallRecord = {
  toolName: string;
  input: Record<string, unknown>;
  output?: Record<string, unknown>;
  status: "success" | "failed" | "simulated" | "skipped";
  durationMs?: number;
  errorMessage?: string;
};

export type ToolResult = {
  action: AgentAction;
  call: ToolCallRecord;
  result: Record<string, unknown>;
};

export type EvaGraphInput = {
  runId: string;
  input: AgentRunInput;
};

export type EvaFinalState = {
  runId: string;
  input: AgentRunInput;
  shortTermContext: Record<string, unknown> | null;
  intent: AgentIntent | null;
  intentConfidence: number | null;
  toolResults: ToolResult[];
  logs: AgentLogEntry[];
  answerDraft: string | null;
  output: AgentRunOutput | null;
  errors: string[];
};
