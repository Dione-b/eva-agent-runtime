import { buildApp } from "./app.js";
import { env } from "./config/env.js";
import { migrateDatabase } from "./infra/db/client.js";

const app = await buildApp();

await migrateDatabase();

await app.listen({ port: env.PORT, host: "0.0.0.0" });
