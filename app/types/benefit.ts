import { z } from "zod"

export const BenefitAnswerSchema = z.object({
  questionId: z.string().min(1),
  value: z.union([z.string(), z.number()]),
})

export const BenefitRunRequestSchema = z.object({
  benefitType: z.string().min(1),
  sessionId: z.string().min(1),
  answers: z.array(BenefitAnswerSchema).min(1),
  stage: z.enum(["standard_completed", "followup"]),
})

export const N8NResultSchema = z.object({
  followup_required: z.boolean(),

  followupQuestions: z
    .array(
      z.object({
        id: z.string(),
        prompt: z.string(),
      })
    )
    .optional(),

  result: z
    .object({
      score: z.number().optional(),
      summary: z.string(),
      recommendation: z.string().optional(),

      metrics: z
        .object({
          customerInputs: z.object({
            totalQuotePreparationTime: z.number(),
            monthlyQuoteVolume: z.number(),
            employeesInvolved: z.number(),
          }),

          assumptions: z.object({
            workingMinutesPerDay: z.number(),
            totalAllocationWeight: z.number(),
            allocationMethod: z.string(),
            cpqTimeMethod: z.string(),
          }),

          overall: z.object({
            manualQuotationTimeMinutes: z.number(),

            lensCpqQuotationTimeMinutes: z.object({
              min: z.number(),
              max: z.number(),
            }),

            timeSavedPerQuotationMinutes: z.object({
              min: z.number(),
              max: z.number(),
            }),

            overallImprovementPercentage: z.object({
              min: z.number(),
              max: z.number(),
            }),

            monthlyTimeSavedHours: z.object({
              min: z.number(),
              max: z.number(),
            }),

            annualTimeSavedHours: z.object({
              min: z.number(),
              max: z.number(),
            }),

            monthlyTimeSavedWorkingDays: z.object({
              min: z.number(),
              max: z.number(),
            }),

            annualTimeSavedWorkingDays: z.object({
              min: z.number(),
              max: z.number(),
            }),

            potentialQuotationCapacityIncreasePercentage: z
              .object({
                min: z.number(),
                max: z.number(),
              })
              .optional(),
          }),

          stageComparison: z.array(
            z.object({
              activity: z.string(),
              allocationWeight: z.number(),
              manualTimeMinutes: z.number(),
              manualTimeHours: z.number(),

              lensCpqTimeMinutes: z.object({
                min: z.number(),
                max: z.number(),
              }),

              timeSavedMinutes: z.object({
                min: z.number(),
                max: z.number(),
              }),

              improvementPercentage: z.object({
                min: z.number(),
                max: z.number(),
              }),
            })
          ),
        })
        .optional(),
    })
    .optional(),
});

export type BenefitRunRequest = z.infer<typeof BenefitRunRequestSchema>
export type N8NResult = z.infer<typeof N8NResultSchema>
