import { z } from "zod";

export const RunIdParamSchema = z.object({
  runId: z.string().uuid()
});
