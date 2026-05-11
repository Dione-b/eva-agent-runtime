export async function searchAzureDevOpsWorkItems(params: {
  repository?: string;
  query: string;
}) {
  return {
    provider: "azure_devops",
    simulated: true,
    items: [
      {
        id: "ADO-1024",
        title: `Update vulnerable dependency${params.repository ? ` in ${params.repository}` : ""}`,
        status: "active",
        priority: "P1"
      }
    ]
  };
}
