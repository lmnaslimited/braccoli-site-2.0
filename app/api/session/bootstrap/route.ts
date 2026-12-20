import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { fnCacheGet, fnCacheSet } from "../../../lib/redis/client"
import { getSession, saveSession } from "../../../lib/session/session"
import type { TuserSession } from "@repo/middleware/types"

const LWhoisSchema = z.object({
  ip: z.string().optional(),
  city: z.string().optional(),
  region: z.string().optional(),
  country: z.string().optional(),
  connection: z.object({ org: z.string().optional() }).optional(),
})

const fnFetchWhois = async (iIp: string) => {
  const Lkey = process.env.WHOIS_IP_API_KEY

  if (!Lkey || !iIp) {
    return undefined
  }

  const LdResponse = await fetch(`https://ipwho.is/${iIp}?apiKey=${Lkey}`)

  if (!LdResponse.ok) return undefined

  const LdJson: unknown = await LdResponse.json()
  const LdParsed = LWhoisSchema.safeParse(LdJson)

  if (!LdParsed.success) return undefined

  return {
    ip: iIp,
    city: LdParsed.data.city,
    region: LdParsed.data.region,
    country: LdParsed.data.country,
    org: LdParsed.data.connection?.org,
    enrichedAt: new Date().toISOString(),
  }
}

export async function POST(iRequest: NextRequest) {
  try {
    const LcurrentIp =
      iRequest.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? ""

    const LdExisting = (await getSession()) ?? {
      sessionId: crypto.randomUUID(),
      anonymousId: crypto.randomUUID(),
    }

    if (LdExisting.enrichment?.ip !== LcurrentIp) {
      const LemailKey = LdExisting.identity?.email
        ? `geo:email:${LdExisting.identity.email}`
        : null

      const LipKey = LcurrentIp ? `geo:ip:${LcurrentIp}` : null

      const Lcached =
        (LemailKey ? await fnCacheGet(LemailKey) : null) ??
        (LipKey ? await fnCacheGet(LipKey) : null)

      if (Lcached) {
        LdExisting.enrichment = JSON.parse(Lcached)
      } else if (LcurrentIp) {
        const LdWhois = await fnFetchWhois(LcurrentIp)

        if (LdWhois) {
          LdExisting.enrichment = LdWhois

          if (LipKey) {
            await fnCacheSet(
              LipKey,
              JSON.stringify(LdWhois),
              60 * 60 * 24 * 30,
            )
          }

          if (LemailKey) {
            await fnCacheSet(
              LemailKey,
              JSON.stringify(LdWhois),
              60 * 60 * 24 * 30,
            )
          }
        }
      }
    }

    await saveSession(LdExisting as TuserSession)

    return NextResponse.json({
      ok: true,
      session: LdExisting,
    })
  } catch {
    return NextResponse.json(
      {
        error: "Unable to bootstrap session",
        code: "SESSION_BOOTSTRAP_FAILED",
      },
      { status: 500 },
    )
  }
}