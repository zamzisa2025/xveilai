
'use server';
/**
 * @fileOverview Generates a draft marketing roadmap based on business profile information.
 *
 * - generateMarketingRoadmap - A function that generates a marketing roadmap.
 * - GenerateMarketingRoadmapInput - The input type for the generateMarketingRoadmap function.
 * - GenerateMarketingRoadmapOutput - The return type for the generateMarketingRoadmap function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateMarketingRoadmapInputSchema = z.object({
  businessNiche: z.string().describe('The niche of the business.'),
  businessProduct: z.string().describe('The main product or service offered by the business.'),
  marketingGoals: z.string().optional().describe('The primary marketing goals of the business (e.g., brand awareness, lead generation).'),
  targetAudience: z.string().optional().describe('Description of the target audience (demographics, psychographics).'),
  brandVoice: z.string().optional().describe('The desired brand voice or personality.'),
  uniqueSellingProposition: z.string().optional().describe('What makes the business unique.'),
});
export type GenerateMarketingRoadmapInput = z.infer<typeof GenerateMarketingRoadmapInputSchema>;

const GenerateMarketingRoadmapOutputSchema = z.object({
  roadmapText: z.string().describe('A text-based marketing roadmap, including suggested phases, key activities, and strategic recommendations. Should be formatted with markdown for readability (e.g., headings, bullet points).'),
});
export type GenerateMarketingRoadmapOutput = z.infer<typeof GenerateMarketingRoadmapOutputSchema>;

export async function generateMarketingRoadmap(input: GenerateMarketingRoadmapInput): Promise<GenerateMarketingRoadmapOutput> {
  return generateMarketingRoadmapFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateMarketingRoadmapPrompt',
  input: {schema: GenerateMarketingRoadmapInputSchema},
  output: {schema: GenerateMarketingRoadmapOutputSchema},
  prompt: `You are an expert marketing strategist AI. Based on the provided business information, generate a comprehensive, actionable marketing roadmap.

Business Information:
Niche: {{{businessNiche}}}
Product/Service: {{{businessProduct}}}
{{#if marketingGoals}}Marketing Goals: {{{marketingGoals}}}{{/if}}
{{#if targetAudience}}Target Audience: {{{targetAudience}}}{{/if}}
{{#if brandVoice}}Brand Voice: {{{brandVoice}}}{{/if}}
{{#if uniqueSellingProposition}}Unique Selling Proposition: {{{uniqueSellingProposition}}}{{/if}}

Instructions:
Generate a marketing roadmap. The roadmap should be text-based and formatted using Markdown for clear readability (e.g., use headings like '## Phase 1: Foundation & Awareness', bullet points for key activities).

The roadmap should include:
1.  **Introduction/Executive Summary:** A brief overview of the strategic direction.
2.  **Key Phases (e.g., 3-4 phases):** Such as "Phase 1: Foundation & Awareness," "Phase 2: Engagement & Lead Generation," "Phase 3: Conversion & Growth," "Phase 4: Loyalty & Advocacy."
3.  **For each Phase:**
    *   A brief description of the phase's objective.
    *   A list of 3-5 key activities or tactics to be implemented during that phase (e.g., "Develop core brand messaging," "Set up social media profiles," "Run targeted ad campaigns on Facebook," "Create a lead magnet Ebook," "Implement email marketing automation," "Launch a customer referral program").
    *   Optionally, suggest key metrics to track for that phase.
4.  **Overall Strategic Recommendations:** Any overarching advice or important considerations.

Ensure the roadmap is tailored to the provided business information. Be practical and actionable.
Return the output as a single string in the 'roadmapText' field.
`,
});

const generateMarketingRoadmapFlow = ai.defineFlow(
  {
    name: 'generateMarketingRoadmapFlow',
    inputSchema: GenerateMarketingRoadmapInputSchema,
    outputSchema: GenerateMarketingRoadmapOutputSchema,
  },
  async (input) => {
    const {output} = await prompt(input);
    if (!output || !output.roadmapText) {
      throw new Error('AI failed to generate marketing roadmap text.');
    }
    // Ensure output is just the object, Zod schema handles structure
    return output;
  }
);
