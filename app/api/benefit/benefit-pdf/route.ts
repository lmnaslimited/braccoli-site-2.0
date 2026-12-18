import { NextResponse } from "next/server"
import { fnGetCacheData } from "../../../utils/strapi/get-data"
import { clTransformerFactory } from "@repo/middleware"
import { TbenefitPdfContentTarget, Tcontext } from "@repo/middleware/types"

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const LLocale = searchParams.get("locale") || "en"
  const LBenefitType = searchParams.get("benefit_type");

  // Prepare the context object that will be passed to the transformer
  const LdContext: Tcontext = {
    locale: LLocale,
    filters:{
      benefit_type:{
        eq: LBenefitType
      }
    }
  }

  try {
    // Use the cache data function to fetch form data using a "benefitPdfContents" transformer
    // This likely maps raw backend data into a structured `TbenefitPdfContentTarget` format
    const LdPageData:TbenefitPdfContentTarget = await fnGetCacheData(LdContext, clTransformerFactory.createTransformer("benefitPdfContents"))
    // Return the fetched and transformed data as JSON response
const LdPdfContent = LdPageData.benefitPdfContents?.[0];

if (!LdPdfContent) {
  return NextResponse.json(
    { error: "No PDF content found for this benefit type" },
    { status: 404 }
  );
}

return NextResponse.json(LdPdfContent);  } catch {
    // Return an error response with status 500 (Internal Server Error)
    return NextResponse.json(
      { error: "Failed to fetch Benefit Creator Chat Setup" },
      { status: 500 },
    )
  }
}
