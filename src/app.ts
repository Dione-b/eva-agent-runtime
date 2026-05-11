import cors from "@fastify/cors";
import Fastify from "fastify";
import { agentRoutes } from "./routes/agent.routes.js";
import { healthRoutes } from "./routes/health.routes.js";
import { logger } from "./observability/logger.js";

export async function buildApp() {
  const app = Fastify({ loggerInstance: logger });
  await app.register(cors);
  await app.register(healthRoutes);
  await app.register(agentRoutes);
  return app;
}
