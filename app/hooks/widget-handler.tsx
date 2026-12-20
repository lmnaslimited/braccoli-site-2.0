"use client"

import { useState, useRef } from "react"
import type { ReactNode } from "react"

import {
  TformMode,
  TbenefitType,
} from "@repo/middleware/types"

type TwidgetProps = Record<string, unknown>
type TwidgetRegistry = Record<string, React.ComponentType<TwidgetProps>>

export const fnUseWidgetHandler = () => {
  const [LactiveSection, fnSetActiveSection] = useState<string | null>(null)
  const [LactiveWidget, fnSetActiveWidget] = useState<string | null>(null)
  const [LdWidgetProps, fnSetWidgetProps] = useState<TwidgetProps | null>(null)

  const LwidgetRef = useRef<HTMLDivElement>(null)

  const fnOpenWidget = (
    iWidgetName: string,
    iSectionId: string,
    idProps?: TwidgetProps
  ) => {
    if (LactiveSection === iSectionId && LactiveWidget === iWidgetName) {
      fnSetActiveSection(null)
      fnSetActiveWidget(null)
      return
    }

    fnSetActiveSection(iSectionId)
    fnSetActiveWidget(iWidgetName)
    fnSetWidgetProps(idProps || null)

    setTimeout(() => {
      LwidgetRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      })
    }, 100)
  }

  const fnOpenCTA = (
    iSectionId: string,
    idOptions: {
      formMode?: TformMode | null
      benefitMode?: TbenefitType | null
      label?: string
    }
  ) => {
    // Handle the literal "undefined" coming from Strapi
    const LformMode = idOptions.formMode as string | null | undefined

    if (LformMode && LformMode !== "undefined") {
      fnOpenWidget("form", iSectionId, {
        formMode: LformMode as TformMode,
        formTitle: idOptions.label,
      })
      return
    }

    if (idOptions.benefitMode) {
      fnOpenWidget("chat", iSectionId, {
        benefitType: idOptions.benefitMode,
      })
    }
  }

  const fnRenderWidget = (
    iSectionId: string,
    idRegistry: TwidgetRegistry
  ): ReactNode => {
    if (LactiveSection !== iSectionId) return null
    if (!LactiveWidget) return null

    const LWidgetComponent = idRegistry[LactiveWidget]
    if (!LWidgetComponent) return null

    return (
      <div ref={LwidgetRef}>
        <LWidgetComponent {...(LdWidgetProps ?? {})} />
      </div>
    )
  }

  return { fnOpenCTA, fnRenderWidget }
}