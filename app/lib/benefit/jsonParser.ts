import { LN8NResultSchema, type Tn8NResult } from "@repo/middleware/types"

export function parseBenefitJson(payload: unknown): Tn8NResult {
  let target = payload
  if (typeof payload === "string") {
    try {
      target = JSON.parse(payload)
    } catch {
      target = null
    }
  }

  const parsed = LN8NResultSchema.safeParse(target)
  if (parsed.success) {
    return parsed.data
  }

  if (typeof payload === "string") {
    const retried = LN8NResultSchema.safeParse(JSON.parse(payload.trim()))
    if (retried.success) {
      return retried.data
    }
  }

  throw new Error("invalid_benefit_json")
}
