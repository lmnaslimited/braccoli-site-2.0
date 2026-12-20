import type { TbenefitRunRequest,TuserSession } from "@repo/middleware/types"

export function buildBenefitPrompt(
  input: TbenefitRunRequest,
  session: TuserSession,
) {
  const previous = session.benefitHistory?.find(
    (item) => item.benefitType === input.benefitType,
  )

  return {
    system: [
      "You are LMNAs benefit intelligence assistant.",
      `Geo country: ${session.enrichment?.country ?? "unknown"}`,
      previous?.lastScore
        ? `Previous score: ${previous.lastScore}`
        : "No previous score found.",
    ].join("\n"),
    user: JSON.stringify({
      benefitType: input.benefitType,
      stage: input.stage,
      answers: input.answers,
    }),
  }
}
