'use server';
/**
 * @fileOverview Provides AI-generated insights for a given business niche.
 *
 * - generateNicheInsight - A function that generates a marketing insight for a business niche.
 * - GenerateNicheInsightInput - The input type for the generateNicheInsight function.
 * - GenerateNicheInsightOutput - The return type for the generateNicheInsight function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateNicheInsightInputSchema = z.object({
  businessNiche: z.string().describe('The niche of the business for which to generate an insight.'),
});
export type GenerateNicheInsightInput = z.infer<typeof GenerateNicheInsightInputSchema>;

const GenerateNicheInsightOutputSchema = z.object({
  insight: z.string().describe('A concise (1-2 sentence) insight about a current trend, challenge, or opportunity relevant to marketing in this niche.'),
});
export type GenerateNicheInsightOutput = z.infer<typeof GenerateNicheInsightOutputSchema>;

export async function generateNicheInsight(input: GenerateNicheInsightInput): Promise<GenerateNicheInsightOutput> {
  return generateNicheInsightFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateNicheInsightPrompt',
  input: {schema: GenerateNicheInsightInputSchema},
  output: {schema: GenerateNicheInsightOutputSchema},
  prompt: `You are a marketing analyst AI. Your goal is to provide a concise (1-2 sentences) and actionable insight for a given business niche.
Focus on a current trend, challenge, or opportunity relevant to marketing in that niche.

Business Niche: {{{businessNiche}}}

Generate an insightful marketing tip or observation.`,
});

const generateNicheInsightFlow = ai.defineFlow(
  {
    name: 'generateNicheInsightFlow',
    inputSchema: GenerateNicheInsightInputSchema,
    outputSchema: GenerateNicheInsightOutputSchema,
  },
  async (input) => {
    const {output} = await prompt(input);
    return output!;
  }
);
