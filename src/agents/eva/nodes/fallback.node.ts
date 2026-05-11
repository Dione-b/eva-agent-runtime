export async function fallbackNode() {
  return {
    toolResults: [
      {
        action: {
          type: "none" as const,
          status: "skipped" as const,
          target: "none"
        },
        call: {
          toolName: "none",
          input: {},
          status: "skipped" as const
        },
        result: { reason: "Insufficient context for tool execution" }
      }
    ],
    logs: [
      {
        nodeName: "fallbackNode",
        level: "warn" as const,
        message: "Fallback path selected"
      }
    ]
  };
}
