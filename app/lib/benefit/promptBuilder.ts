import type {
  TbenefitRunRequest,
  TuserSession,
} from "@repo/middleware/types"

export const fnBuildBenefitPrompt = (
  idInput: TbenefitRunRequest,
  idSession: TuserSession,
) => {
  const LdPrevious = idSession.benefitHistory?.find(
    (LdItem) => LdItem.benefitType === idInput.benefitType,
  )

  return {
    system: [
      "You are LMNAs benefit intelligence assistant.",
      `Geo country: ${idSession.enrichment?.country ?? "unknown"}`,
      LdPrevious?.lastScore
        ? `Previous score: ${LdPrevious.lastScore}`
        : "No previous score found.",
    ].join("\n"),

    user: JSON.stringify({
      benefitType: idInput.benefitType,
      stage: idInput.stage,
      answers: idInput.answers,
    }),
  }
}