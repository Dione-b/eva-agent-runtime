import { describe, expect, it } from "vitest";
import { searchAzureDevOpsWorkItems } from "../tools/azure-devops.tool.js";
import { queryKnowledgeBase } from "../tools/knowledge-base.tool.js";
import { getSecurityFindingDetails } from "../tools/security-api.tool.js";

describe("simulated tools", () => {
  it("returns security finding details", async () => {
    const result = await getSecurityFindingDetails({
      repository: "api-payments",
      severity: "high"
    });

    expect(result.simulated).toBe(true);
    expect(result.finding.risk).toBe("high");
  });

  it("returns Azure DevOps work items", async () => {
    const result = await searchAzureDevOpsWorkItems({
      repository: "api-payments",
      query: "auth failure"
    });

    expect(result.items[0]?.id).toBe("ADO-1024");
  });

  it("returns knowledge base documents", async () => {
    const result = await queryKnowledgeBase({ query: "procedimento" });
    expect(result.documents.length).toBeGreaterThan(0);
  });
});
