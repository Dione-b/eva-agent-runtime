import { generateGeminiJson } from "../../../infra/gemini.js";
import { generateAnswerPrompt } from "../prompts/generate-answer.prompt.js";
import type { EvaStateType } from "../state.js";

export async function generateAnswerNode(state: EvaStateType) {
  try {
    const gemini = await generateGeminiJson(generateAnswerPrompt, {
      input: state.input,
      intent: state.intent,
      confidence: state.intentConfidence,
      shortTermContext: state.shortTermContext,
      toolResults: state.toolResults.map((item) => item.result)
    });
    const answer = (gemini as { answer?: unknown } | null)?.answer;
    if (typeof answer === "string" && answer.length >= 10) {
      return {
        answerDraft: answer,
        logs: [
          {
            nodeName: "generateAnswerNode",
            level: "info" as const,
            message: "Answer generated with Gemini",
            metadata: { source: "gemini" }
          }
        ]
      };
    }
  } catch (error) {
    return generateFallbackAnswer(state, error);
  }

  return generateFallbackAnswer(state);
}

function generateFallbackAnswer(state: EvaStateType, error?: unknown) {
  const severity = state.input.context?.severity;
  const repository = state.input.context?.repository;
  const review =
    state.intent === "security_triage" &&
    (severity === "high" || severity === "critical");
  const answer =
    state.intent === "security_triage"
      ? `Foi identificado um alerta${severity ? ` de severidade ${severity}` : ""}${repository ? ` no repositório ${repository}` : ""}. Recomendo validar a evidência, atualizar a dependência afetada, executar testes de regressão e abrir acompanhamento com prioridade compatível. ${review ? "Revisão humana é recomendada antes de concluir a mitigação." : ""}`.trim()
      : state.intent === "azure_devops_lookup"
        ? "A busca simulada no Azure DevOps retornou itens relacionados. Valide os tickets encontrados antes de decidir próximos passos."
        : state.intent === "knowledge_base_question"
          ? "A base de conhecimento simulada retornou políticas relacionadas. Use os documentos citados como referência e confirme o procedimento com o responsável do processo."
          : "Não há contexto suficiente para uma conclusão confiável. Forneça mais detalhes técnicos, sistema afetado, severidade e evidências disponíveis.";

  return {
    answerDraft: answer,
    logs: [
      {
        nodeName: "generateAnswerNode",
        level: error ? ("warn" as const) : ("info" as const),
        message: "Answer generated with deterministic fallback",
        metadata: { error: error instanceof Error ? error.message : undefined }
      }
    ]
  };
}
