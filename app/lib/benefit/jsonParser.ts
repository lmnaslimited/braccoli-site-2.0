import { LN8NResultSchema, type Tn8NResult } from "@repo/middleware/types"

export const fnParseBenefitJson = (iPayload: unknown): Tn8NResult => {
  let LTarget = iPayload

  if (typeof iPayload === "string") {
    try {
      LTarget = JSON.parse(iPayload)
    } catch {
      LTarget = null
    }
  }

  const LdParsed = LN8NResultSchema.safeParse(LTarget)

  if (LdParsed.success) {
    return LdParsed.data
  }

  if (typeof iPayload === "string") {
    const LdRetried = LN8NResultSchema.safeParse(
      JSON.parse(iPayload.trim()),
    )

    if (LdRetried.success) {
      return LdRetried.data
    }
  }

  throw new Error("invalid_benefit_json")
}