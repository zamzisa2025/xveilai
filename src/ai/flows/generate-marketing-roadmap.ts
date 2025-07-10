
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

const RoadmapPhaseSchema = z.object({
  phaseName: z.string().describe('The name of the marketing phase (e.g., "Phase 1: Foundation & Awareness", "Phase 2: Engagement & Lead Generation").'),
  objective: z.string().describe('A brief, one-sentence description of this phase\'s primary objective.'),
  activities: z.array(z.object({
    activity: z.string().describe('A specific, actionable marketing activity or tactic (e.g., "Develop core brand messaging and visual identity kit").'),
    description: z.string().describe('A 1-2 sentence description explaining what this activity entails and why it is important for this phase.'),
  })).describe('An array of 3-5 key activities for this phase.'),
  kpis: z.array(z.string()).describe('An array of 2-3 Key Performance Indicators (KPIs) to measure success in this phase (e.g., "Website Traffic", "Social Media Follower Growth").'),
  budgetConsiderations: z.string().describe('A brief recommendation on budget allocation for this phase (e.g., "Low, focus on organic efforts and one-time setup costs", "Medium, allocate funds for content creation and targeted ads").'),
});

const GenerateMarketingRoadmapOutputSchema = z.object({
  executiveSummary: z.string().describe('A brief (2-3 sentences) high-level overview of the strategic direction based on the user\'s profile.'),
  phases: z.array(RoadmapPhaseSchema).describe('An array of 3-4 distinct, sequential marketing phases.'),
  overallRecommendations: z.string().describe('A final concluding thought or overarching piece of advice for implementing the roadmap successfully.'),
});
export type GenerateMarketingRoadmapOutput = z.infer<typeof GenerateMarketingRoadmapOutputSchema>;

export async function generateMarketingRoadmap(input: GenerateMarketingRoadmapInput): Promise<GenerateMarketingRoadmapOutput> {
  return generateMarketingRoadmapFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateMarketingRoadmapPrompt',
  input: {schema: GenerateMarketingRoadmapInputSchema},
  output: {schema: GenerateMarketingRoadmapOutputSchema},
  prompt: `You are an expert marketing strategist AI. Based on the provided business information, generate a comprehensive, actionable, and structured marketing roadmap.

Business Information:
Niche: {{{businessNiche}}}
Product/Service: {{{businessProduct}}}
{{#if marketingGoals}}Marketing Goals: {{{marketingGoals}}}{{/if}}
{{#if targetAudience}}Target Audience: {{{targetAudience}}}{{/if}}
{{#if brandVoice}}Brand Voice: {{{brandVoice}}}{{/if}}
{{#if uniqueSellingProposition}}Unique Selling Proposition: {{{uniqueSellingProposition}}}{{/if}}

Instructions:
Generate a structured marketing roadmap. The output must conform to the specified JSON schema.

1.  **Executive Summary:** Start with a brief (2-3 sentences) high-level overview of the strategic direction.
2.  **Phases:** Create 3-4 distinct, sequential phases. Common examples are "Phase 1: Foundation & Awareness," "Phase 2: Engagement & Lead Generation," "Phase 3: Conversion & Growth," and "Phase 4: Loyalty & Advocacy."
3.  **For each Phase, provide:**
    *   \`phaseName\`: A clear, descriptive name for the phase.
    *   \`objective\`: A concise, one-sentence goal for this phase.
    *   \`activities\`: A list of 3-5 key activities. For each activity, include:
        *   \`activity\`: The name of the specific tactic (e.g., "Set up and optimize social media profiles").
        *   \`description\`: A 1-2 sentence explanation of the activity.
    *   \`kpis\`: A list of 2-3 relevant Key Performance Indicators (KPIs) to track success (e.g., "Website Traffic," "Social Media Follower Growth," "Email Open Rate").
    *   \`budgetConsiderations\`: A short, practical recommendation on budgeting for this phase (e.g., "Low, focus on organic efforts," "Medium, allocate to content and ads").
4.  **Overall Recommendations:** Conclude with a final piece of overarching advice for success.

Ensure the entire roadmap is tailored to the provided business information. The advice should be practical and actionable for a small to medium-sized business.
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
    if (!output || !output.phases?.length) {
      throw new Error('AI failed to generate a valid marketing roadmap.');
    }
    return output;
  }
);
