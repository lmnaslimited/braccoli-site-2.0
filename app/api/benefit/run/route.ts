import { NextResponse } from "next/server"
import { LBenefitRunRequestSchema } from "@repo/middleware/types"
import { getSession, saveSession } from "../../../lib/session/session"
import { fnBuildBenefitPrompt } from "../../../lib/benefit/promptBuilder"
import { fnRunBenefitWorkflow } from "../../../lib/n8n/client"
import { fnParseBenefitJson } from "../../../lib/benefit/jsonParser"
import { fnUpsertBenefitHistory } from "../../../lib/benefit/benefitSessionStore"

export async function POST(iRequest: Request) {
  try {
    const LdBody: unknown = await iRequest.json()
    const LdInput = LBenefitRunRequestSchema.parse(LdBody)
    const LdSession = await getSession()

    if (!LdSession || LdSession.sessionId !== LdInput.sessionId) {
      return NextResponse.json(
        { error: "Invalid session", code: "SESSION_INVALID" },
        { status: 401 },
      )
    }

    const LdPrompts = fnBuildBenefitPrompt(LdInput, LdSession)

    const LdWorkflowResponse = await fnRunBenefitWorkflow({
      session: LdSession,
      input: LdInput,
      prompts: LdPrompts,
    })

    const LdParsed = fnParseBenefitJson(LdWorkflowResponse)

    if (LdParsed.followup_required) {
      return NextResponse.json({
        ok: true,
        followupRequired: true,
        followupQuestions: LdParsed.followupQuestions ?? [],
      })
    }

    LdSession.benefitHistory = fnUpsertBenefitHistory(
      LdSession,
      LdInput.benefitType,
      LdParsed.result?.score,
    )

    await saveSession(LdSession)

    return NextResponse.json({
      ok: true,
      followupRequired: false,
      result: LdParsed.result,
    })
  } catch {
    return NextResponse.json(
      { error: "Benefit run failed", code: "BENEFIT_RUN_FAILED" },
      { status: 500 },
    )
  }
}