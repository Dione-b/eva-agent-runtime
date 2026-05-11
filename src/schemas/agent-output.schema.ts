import { z } from "zod";

export const AgentIntentSchema = z.enum([
  "security_triage",
  "azure_devops_lookup",
  "knowledge_base_question",
  "general_question",
  "fallback"
]);

export const AgentActionSchema = z.object({
  type: z.enum([
    "create_ticket",
    "search_ticket",
    "query_security_api",
    "query_knowledge_base",
    "none"
  ]),
  status: z.enum(["success", "failed", "simulated", "skipped"]),
  target: z.string(),
  metadata: z.record(z.string(), z.unknown()).optional()
});

export const AgentRunOutputSchema = z.object({
  runId: z.string(),
  intent: AgentIntentSchema,
  answer: z.string().min(10),
  actions: z.array(AgentActionSchema),
  confidence: z.number().min(0).max(1),
  needsHumanReview: z.boolean()
});

export type AgentIntent = z.infer<typeof AgentIntentSchema>;
export type AgentAction = z.infer<typeof AgentActionSchema>;
export type AgentRunOutput = z.infer<typeof AgentRunOutputSchema>;
