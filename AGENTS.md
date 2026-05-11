# Repository Guidelines

## Project Structure & Module Organization

Source code lives in `src/`. API entry points are `src/server.ts` and `src/app.ts`. Routes are in `src/routes/`, agent orchestration is in `src/agents/eva/`, and graph nodes are in `src/agents/eva/nodes/`. Shared contracts live in `src/schemas/`. External integrations and adapters are split between `src/tools/`, `src/infra/`, and `src/repositories/`. Tests live in `src/tests/`. Architecture notes are in `docs/`.

## Build, Test, and Development Commands

- `pnpm install`: install dependencies.
- `pnpm dev`: run the API in watch mode with `tsx`.
- `pnpm build`: compile TypeScript into `dist/`.
- `pnpm start`: run the compiled server from `dist/server.js`.
- `pnpm test`: run Vitest unit tests.
- `RUN_INTEGRATION_TESTS=true pnpm test`: include PostgreSQL and Redis integration tests.
- `docker compose up -d postgres redis`: start local infrastructure.

Use `.env.example` as the template for local configuration.

## Coding Style & Naming Conventions

Use TypeScript with strict mode enabled. Keep modules small and aligned with existing folders. File names use kebab-case with role suffixes, for example `classify-intent.node.ts`, `agent-input.schema.ts`, and `security-api.tool.ts`. Prefer named exports for project modules. Keep comments short and only where they clarify non-obvious behavior.

Formatting is handled by Prettier via `pnpm format`. Linting is handled by ESLint via `pnpm lint`.

## Testing Guidelines

Tests use Vitest and follow `*.test.ts` naming under `src/tests/`. Unit tests should cover schemas, tools, graph routing, and output validation. Tests that require PostgreSQL or Redis must be guarded behind `RUN_INTEGRATION_TESTS=true` so the default test suite stays fast and local.

When changing graph behavior, add or update tests for the affected intent path and error path.

## Commit & Pull Request Guidelines

This repository has no established Git history yet. Use concise, imperative commit messages such as `Add EVA graph routing` or `Validate agent output schema`.

Pull requests should include a short summary, test results, configuration changes, and any known limitations. Link related issues when available. For API behavior changes, include example requests or responses.

## Security & Configuration Tips

Never commit `.env` or API keys. Gemini should run only when `GEMINI_API_KEY` is configured; deterministic fallbacks must keep local demos usable without secrets. Mark simulated tools honestly with `simulated: true`.
