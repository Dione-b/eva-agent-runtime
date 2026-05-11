import { generateGeminiJson } from "../../../infra/gemini.js";
import {
  AgentIntentSchema,
  type AgentIntent
} from "../../../schemas/agent-output.schema.js";
import { classifyIntentPrompt } from "../prompts/classify-intent.prompt.js";
import type { EvaStateType } from "../state.js";

export function classifyIntentHeuristic(message: string): {
  intent: AgentIntent;
  confidence: number;
} {
  const text = message.toLowerCase();
  if (/\b(vulnerabilidade|cve|pacote inseguro|alerta|severidade|critical|high)\b/.test(text)) {
    return { intent: "security_triage", confidence: 0.86 };
  }
  if (/\b(ticket|task|board|sprint|azure devops|work item)\b/.test(text)) {
    return { intent: "azure_devops_lookup", confidence: 0.82 };
  }
  if (/\b(política|politica|documentação|documentacao|processo|procedimento|orientação|orientacao)\b/.test(text)) {
    return { intent: "knowledge_base_question", confidence: 0.8 };
  }
  if (text.trim().length >= 20) {
    return { intent: "general_question", confidence: 0.62 };
  }
  return { intent: "fallback", confidence: 0.35 };
}

export async function classifyIntentNode(state: EvaStateType) {
  try {
    const gemini = await generateGeminiJson(classifyIntentPrompt, {
      message: state.input.message,
      context: state.input.context
    });
    const intent = AgentIntentSchema.safeParse(
      (gemini as { intent?: unknown } | null)?.intent
    );
    const confidence = Number((gemini as { confidence?: unknown } | null)?.confidence);
    if (intent.success && Number.isFinite(confidence)) {
      return {
        intent: intent.data,
        intentConfidence: Math.max(0, Math.min(1, confidence)),
        logs: [
          {
            nodeName: "classifyIntentNode",
            level: "info" as const,
            message: "Intent classified successfully",
            metadata: { source: "gemini", intent: intent.data, confidence }
          }
        ]
      };
    }
  } catch (error) {
    return fallbackClassification(state, error);
  }

  return fallbackClassification(state);
}

function fallbackClassification(state: EvaStateType, error?: unknown) {
  const result = classifyIntentHeuristic(state.input.message);
  return {
    intent: result.intent,
    intentConfidence: result.confidence,
    logs: [
      {
        nodeName: "classifyIntentNode",
        level: error ? ("warn" as const) : ("info" as const),
        message: "Intent classified with heuristic fallback",
        metadata: {
          intent: result.intent,
          confidence: result.confidence,
          error: error instanceof Error ? error.message : undefined
        }
      }
    ]
  };
}
