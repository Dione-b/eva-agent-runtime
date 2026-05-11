import type { FastifyInstance } from "fastify";
import { pool } from "../infra/db/client.js";
import { redis } from "../infra/redis.js";

export async function healthRoutes(app: FastifyInstance) {
  app.get("/health", async () => {
    const services = {
      api: "ok",
      postgres: "ok",
      redis: "ok"
    };

    try {
      await pool.query("SELECT 1");
    } catch {
      services.postgres = "error";
    }

    try {
      if (redis.status === "wait") {
        await redis.connect();
      }
      await redis.ping();
    } catch {
      services.redis = "error";
    }

    return {
      status: Object.values(services).every((service) => service === "ok")
        ? "ok"
        : "degraded",
      services
    };
  });
}
