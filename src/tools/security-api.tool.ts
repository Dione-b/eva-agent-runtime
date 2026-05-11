export async function getSecurityFindingDetails(params: {
  packageName?: string;
  severity?: string;
  repository?: string;
}) {
  return {
    provider: "security_api",
    simulated: true,
    finding: {
      packageName: params.packageName ?? "unknown",
      repository: params.repository ?? "unknown",
      severity: params.severity ?? "unknown",
      risk:
        params.severity === "critical" || params.severity === "high"
          ? "high"
          : "medium",
      recommendation: "Update dependency and run regression tests."
    }
  };
}
