# Fluxo do Agente

```txt
START
  -> validateInputNode
  -> loadContextNode
  -> classifyIntentNode
  -> routeByIntent
    -> securityTriageNode
    -> azureDevOpsLookupNode
    -> knowledgeBaseNode
    -> fallbackNode
  -> generateAnswerNode
  -> validateOutputNode
  -> persistRunNode
END
```

## Failure modes tratados

- Entrada inválida retorna erro HTTP 400 antes do grafo público.
- Redis indisponível degrada para contexto nulo.
- Gemini indisponível usa classificação e resposta determinísticas.
- Output inválido vira fallback validado com revisão humana.
- Falha de persistência é registrada no estado como erro.
