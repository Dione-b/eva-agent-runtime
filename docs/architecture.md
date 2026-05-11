# Arquitetura

O EVA Agent Runtime separa API, contratos, grafo, tools, infraestrutura e persistência.

```txt
Fastify routes
  -> schemas
  -> agents/eva/graph
  -> agents/eva/nodes
  -> tools
  -> repositories
  -> PostgreSQL / Redis / Gemini
```

O contrato público é mantido em `src/schemas`. O grafo trabalha com estado tipado e cada node retorna apenas o delta que altera o estado.

## Trade-offs

- Heurística fallback aumenta demo reliability, mas pode divergir do Gemini.
- Persistência no final reduz writes intermediários, mas perde logs se o processo morrer antes do node final.
- Tools simuladas são honestas para portfólio, mas não provam limites de APIs reais.
