# EVA Agent Runtime

## Objetivo

API de orquestração de agentes com LangGraph.js, Gemini, Fastify, Zod, PostgreSQL e Redis.

## Problema

LLMs isolados não bastam para fluxos corporativos porque precisam de validação, contexto, tools, logs, controle de estado e rastreabilidade.

## Solução

Runtime backend para execução de agentes com grafo de estado, tools simuladas, validação de entrada e saída, persistência de execuções e contexto curto em Redis.

## Arquitetura

```txt
Client -> Fastify -> Zod -> LangGraph StateGraph
  -> loadContextNode -> Redis
  -> classifyIntentNode -> Gemini ou heurística
  -> tool nodes -> Azure DevOps/Security API/Knowledge Base simuladas
  -> generateAnswerNode -> Gemini ou fallback determinístico
  -> validateOutputNode -> Zod
  -> persistRunNode -> PostgreSQL + Redis
```

## Fluxo do agente

O grafo executa `validateInputNode`, `loadContextNode`, `classifyIntentNode`, roteia por intenção, executa um node de tool, gera resposta, valida o contrato final e persiste a execução.

Intenções suportadas: `security_triage`, `azure_devops_lookup`, `knowledge_base_question`, `general_question` e `fallback`.

## Tools

- `searchAzureDevOpsWorkItems`: simula busca de work items.
- `getSecurityFindingDetails`: simula consulta de alerta de segurança.
- `queryKnowledgeBase`: simula recuperação de políticas internas.

Todas retornam `simulated: true`.

## Validação

Zod valida o payload de entrada, as ações e o output final. A resposta final nunca depende de texto livre sem passar pelo schema.

## Observabilidade

Cada node adiciona logs estruturados ao estado. O node final persiste `agent_runs`, `agent_logs` e `tool_calls` em PostgreSQL.

## Como rodar

```bash
cp .env.example .env
docker compose up -d postgres redis
pnpm install
pnpm dev
```

Para subir a API via Docker:

```bash
docker compose up --build
```

## Exemplos

```bash
curl -X POST http://localhost:3333/agents/eva/run \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "user_123",
    "message": "Analise este alerta: vulnerabilidade alta no pacote express do repositório api-payments.",
    "context": {
      "source": "security_alert",
      "repository": "api-payments",
      "severity": "high"
    }
  }'
```

```bash
curl http://localhost:3333/health
```

```bash
curl http://localhost:3333/agents/eva/runs/{runId}
curl http://localhost:3333/agents/eva/runs/{runId}/logs
```

## Testes

```bash
pnpm test
```

Testes de PostgreSQL e Redis ficam protegidos por flag:

```bash
RUN_INTEGRATION_TESTS=true pnpm test
```

## Decisões técnicas

- LangGraph.js: controle explícito de estado, nodes e roteamento condicional.
- Fastify: API HTTP leve e adequada para backend TypeScript.
- Zod: contratos executáveis para input e output.
- PostgreSQL: auditoria de execuções, logs e tool calls.
- Redis: contexto curto com TTL.
- Gemini: LLM real para classificação e geração, com fallback determinístico para demo sem chave.

## Próximos passos

LangSmith ou tracing customizado, retry em chamadas LLM, prompt versioning persistido, Azure DevOps real, RAG com pgvector, autenticação JWT, rate limiting e dashboard simples.
