export const fnRunBenefitWorkflow = async (
  idPayload: Record<string, unknown>,
) => {
  const LwebhookUrl = process.env.N8N_BENEFIT_WEBHOOK_URL
  const LapiKey = process.env.N8N_API_KEY

  if (!LwebhookUrl) {
    throw new Error("n8n_not_configured")
  }

  const LdResponse = await fetch(LwebhookUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(LapiKey ? { "x-api-key": LapiKey } : {}),
    },
    body: JSON.stringify(idPayload),
  })

  if (!LdResponse.ok) {
    throw new Error("n8n_request_failed")
  }

  return (await LdResponse.json()) as unknown
}