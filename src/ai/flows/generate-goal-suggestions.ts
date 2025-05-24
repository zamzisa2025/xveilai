
'use server';
/**
 * @fileOverview Provides AI-generated marketing goal suggestions based on business profile information.
 *
 * - generateGoalSuggestions - A function that generates marketing goal suggestions.
 * - GenerateGoalSuggestionsInput - The input type for the generateGoalSuggestions function.
 * - GenerateGoalSuggestionsOutput - The return type for the generateGoalSuggestions function.
 */

import {ai} from '@/ai/genkit';
import {z}
from 'genkit';
import type {BusinessProfile} from '@/types'; // Assuming BusinessProfile might have more fields

const GenerateGoalSuggestionsInputSchema = z.object({
  businessNiche: z.string().describe('The niche of the business.'),
  businessProduct: z.string().describe('The main product or service offered by the business.'),
  targetAudience: z.string().optional().describe('Description of the target audience.'),
  audiencePainPoints: z.string().optional().describe('The pain points and needs of the target audience.'),
  currentMarketingGoals: z.string().optional().describe('Any marketing goals the user has already identified.'),
  uniqueSellingProposition: z.string().optional().describe('What makes the business unique.'),
  brandVoice: z.string().optional().describe('The desired brand voice or personality.'),
});
export type GenerateGoalSuggestionsInput = z.infer<typeof GenerateGoalSuggestionsInputSchema>;

const GenerateGoalSuggestionsOutputSchema = z.object({
  suggestedGoals: z.array(z.object({
    goal: z.string().describe('A concise, actionable marketing goal suggestion.'),
    reasoning: z.string().describe('A brief explanation (1-2 sentences) for why this goal is relevant.'),
    exampleKPIs: z.array(z.string()).optional().describe('1-2 example Key Performance Indicators (KPIs) for this goal.'),
  })).describe('An array of 3-4 suggested marketing goals with brief reasoning and optional example KPIs.'),
});
export type GenerateGoalSuggestionsOutput = z.infer<typeof GenerateGoalSuggestionsOutputSchema>;

export async function generateGoalSuggestions(input: GenerateGoalSuggestionsInput): Promise<GenerateGoalSuggestionsOutput> {
  return generateGoalSuggestionsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateGoalSuggestionsPrompt',
  input: {schema: GenerateGoalSuggestionsInputSchema},
  output: {schema: GenerateGoalSuggestionsOutputSchema},
  prompt: `You are an expert marketing strategist AI. Based on the provided business information, generate 3-4 actionable and relevant marketing goal suggestions.
For each goal, provide:
1.  The goal itself (e.g., "Increase brand awareness among young professionals", "Generate 50 qualified leads per month for the new product line", "Boost customer engagement on Instagram by 20%").
2.  A brief (1-2 sentences) reasoning for why this goal is suitable for the business.
3.  Optionally, 1-2 example Key Performance Indicators (KPIs) to track this goal (e.g., "Website traffic and social media reach", "Number of demo requests and contact form submissions", "Likes, comments, shares, and follower growth rate").

Business Information:
Niche: {{{businessNiche}}}
Product/Service: {{{businessProduct}}}
{{#if targetAudience}}Target Audience: {{{targetAudience}}}{{/if}}
{{#if audiencePainPoints}}Audience Pain Points: {{{audiencePainPoints}}}{{/if}}
{{#if currentMarketingGoals}}Current User Ideas for Marketing Goals: {{{currentMarketingGoals}}}{{/if}}
{{#if uniqueSellingProposition}}Unique Selling Proposition: {{{uniqueSellingProposition}}}{{/if}}
{{#if brandVoice}}Brand Voice: {{{brandVoice}}}{{/if}}

Focus on providing diverse and strategic goals. Ensure the reasoning directly relates to the provided business information.
Return the output in the specified JSON format.
`,
});

const generateGoalSuggestionsFlow = ai.defineFlow(
  {
    name: 'generateGoalSuggestionsFlow',
    inputSchema: GenerateGoalSuggestionsInputSchema,
    outputSchema: GenerateGoalSuggestionsOutputSchema,
  },
  async (input) => {
    const {output} = await prompt(input);
    if (!output) {
      throw new Error('AI failed to generate goal suggestions.');
    }
    return output;
  }
);

    