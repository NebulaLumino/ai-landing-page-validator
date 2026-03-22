import OpenAI from "openai";
import { NextRequest, NextResponse } from "next/server";
const client = new OpenAI({ baseURL: "https://api.deepseek.com/v1", apiKey: process.env.DEEPSEEK_API_KEY || "" });

export async function POST(req: NextRequest) {
  try {
    const { pageUrl, pageType, trafficSource, conversionGoal, primaryOffer, currentConversionRate } = await req.json();
    if (!pageType?.trim()) return NextResponse.json({ error: "Page type is required." }, { status: 400 });
    const completion = await client.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        { role: "system", content: "You are an expert landing page conversion rate optimization specialist. Audit landing pages for conversion potential and provide actionable improvement recommendations." },
        { role: "user", content: `Audit and validate the conversion potential of this landing page:

**Page URL:** ${pageUrl || "Not provided (analyze by type)"}
**Page Type:** ${pageType || "Sales landing page"}
**Traffic Source:** ${trafficSource || "Mixed (SEO + Paid)"}
**Primary Conversion Goal:** ${conversionGoal || "Lead generation / Signup"}
**Primary Offer:** ${primaryOffer || "Free trial, discount, or lead magnet"}
**Current Conversion Rate:** ${currentConversionRate || "Not sure / Unknown"}

Generate:

## Conversion Rate Estimate
Based on page type and industry benchmarks, estimated current conversion rate range.

## CRO Score (Out of 100)
Overall conversion readiness score with rating: Excellent (80+), Good (60-79), Fair (40-59), Poor (<40).

## 10-Element Audit
Rate each of these 10 elements on a 1-5 scale with specific recommendations:
1. Headline Clarity & Relevance
2. CTA Visibility & Copy
3. Value Proposition Strength
4. Social Proof (testimonials, logos, reviews)
5. Trust Signals (security badges, certifications)
6. Form Design (length, fields, friction)
7. Page Load Speed & Mobile Responsiveness
8. Visual Hierarchy & Readability
9. Urgency & Scarcity Elements
10. Exit Intent & Secondary CTAs

## Top 3 Conversion Killers
The 3 biggest issues currently hurting conversion and how to fix each.

## Quick Wins (implement in 1-2 days)
3 actionable changes that could have immediate positive impact.

## Medium-Term Improvements (1-2 weeks)
3 changes requiring more development time.

## A/B Test Recommendations
Top 2 elements to A/B test based on this audit.

Format with ### headers and a summary table.` },
      ],
      max_tokens: 2500, temperature: 0.7,
    });
    return NextResponse.json({ result: completion.choices[0]?.message?.content || "" });
  } catch (err) { console.error(err); return NextResponse.json({ error: "Generation failed." }, { status: 500 }); }
}
