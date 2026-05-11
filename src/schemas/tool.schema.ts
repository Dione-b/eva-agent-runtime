import { z } from "zod";

export const ToolResultSchema = z.object({
  provider: z.string(),
  simulated: z.boolean(),
  data: z.record(z.string(), z.unknown()).optional()
});

export type ToolResult = z.infer<typeof ToolResultSchema>;
