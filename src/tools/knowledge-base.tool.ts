export async function queryKnowledgeBase(params: { query: string }) {
  return {
    provider: "internal_kb",
    simulated: true,
    documents: [
      {
        title: "Security Incident Response Policy",
        excerpt:
          "High severity vulnerabilities in critical services require P1 ticket creation."
      },
      {
        title: "Engineering Change Management",
        excerpt:
          "Dependency updates must pass regression tests before production rollout."
      }
    ],
    query: params.query
  };
}
