import { z } from "zod";

export const AgentRunInputSchema = z.object({
  userId: z.string().min(3),
  message: z.string().min(5).max(4000),
  context: z
    .object({
      source: z.string().optional(),
      repository: z.string().optional(),
      severity: z.enum(["low", "medium", "high", "critical"]).optional(),
      ticketId: z.string().optional()
    })
    .optional()
});

export type AgentRunInput = z.infer<typeof AgentRunInputSchema>;
