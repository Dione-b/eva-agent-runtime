import "dotenv/config";
import { z } from "zod";

const EnvSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(3333),
  DATABASE_URL: z
    .string()
    .url()
    .default("postgresql://eva:eva@localhost:5432/eva_agent_runtime"),
  REDIS_URL: z.string().url().default("redis://localhost:6379"),
  GEMINI_API_KEY: z.string().optional(),
  GEMINI_MODEL: z.string().default("gemini-2.5-flash"),
  LOG_LEVEL: z.string().default("debug")
});

export const env = EnvSchema.parse(process.env);
