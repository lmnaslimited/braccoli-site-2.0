import type { TuserSession } from "@repo/middleware/types"

export const fnUpsertBenefitHistory = (
  idSession: TuserSession,
  iBenefitType: string,
  iScore?: number,
): TuserSession["benefitHistory"] => {
  const LaHistory = idSession.benefitHistory ?? []

  const LaHistoryWithoutCurrent = LaHistory.filter(
    (LdEntry) => LdEntry.benefitType !== iBenefitType,
  )

  return [
    ...LaHistoryWithoutCurrent,
    {
      benefitType: iBenefitType,
      lastCalculatedAt: new Date().toISOString(),
      lastScore: iScore,
    },
  ]
}