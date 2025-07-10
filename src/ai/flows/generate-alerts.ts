'use server';
/**
 * @fileOverview Provides AI-generated proactive alerts and opportunities based on a user's business profile.
 *
 * - generateAlerts - A function that generates alerts.
 * - GenerateAlertsInput - The input type for the generateAlerts function.
 * - GenerateAlertsOutput - The return type for the generateAlerts function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

export const GenerateAlertsInputSchema = z.object({
  businessNiche: z.string().describe('The niche of the business.'),
  marketingGoals: z.string().describe('The primary marketing goals of the business (e.g., brand awareness, lead generation).'),
  competitors: z.string().optional().describe('A description of the business\'s key competitors.'),
});
export type GenerateAlertsInput = z.infer<typeof GenerateAlertsInputSchema>;

export const GenerateAlertsOutputSchema = z.object({
  alerts: z.array(z.object({
      title: z.string().describe('A short, catchy title for the alert (e.g., "Trending Topic Opportunity", "Strategic Content Gap").'),
      description: z.string().describe('A 1-2 sentence description explaining the alert or opportunity.'),
      suggestedAction: z.object({
        text: z.string().describe('The text for the call-to-action link (e.g., "Get AI Prompts", "Explore Analytics").'),
        link: z.string().describe('The relevant in-app link for the action (e.g., "/ai-prompts", "/analytics-dashboard").'),
      }).optional().describe('An optional suggested next step for the user to take within the app.'),
    })
  ).describe('An array of 2-3 personalized alerts or opportunities.'),
});
export type GenerateAlertsOutput = z.infer<typeof GenerateAlertsOutputSchema>;


export async function generateAlerts(input: GenerateAlertsInput): Promise<GenerateAlertsOutput> {
  return generateAlertsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateAlertsPrompt',
  input: {schema: GenerateAlertsInputSchema},
  output: {schema: GenerateAlertsOutputSchema},
  prompt: `You are a proactive AI marketing strategist. Your job is to analyze a user's business profile and generate 2-3 timely, actionable alerts or opportunities.
These alerts should feel personalized and directly related to the user's goals and niche.

Business Information:
-   Niche: {{{businessNiche}}}
-   Marketing Goals: {{{marketingGoals}}}
-   Known Competitors: {{{competitors}}}

Instructions:
1.  Generate 2-3 distinct alerts.
2.  For each alert, provide a clear 'title' and a concise 'description'.
3.  Each alert should seem like a real, current insight. You can invent plausible trending topics, competitor actions, or strategic suggestions.
4.  For each alert, provide a 'suggestedAction' with link text and a relevant in-app URL. The available URLs are:
    -   '/ai-prompts' (for content generation ideas)
    -   '/analytics-dashboard' (for performance review)
    -   '/strategy-builder' (for strategic planning)
    -   '/creator-hub' (for learning resources)
    -   '/dashboard' (to review the business profile)

Example Scenarios to Inspire Your Output:
-   If the goal is "brand awareness," suggest content about a trending topic in their niche.
-   If the goal is "lead generation," suggest creating a lead magnet (e.g., a guide) and link to '/ai-prompts' to help write it.
-   If they listed competitors, you could create an alert like "Competitor X just launched a new campaign, consider a counter-offer." and link to '/strategy-builder'.
-   Suggest a specific type of content that works well in their niche (e.g., "Video content is performing well for [niche], consider creating a short tutorial.").

Return the output in the specified JSON format.
`,
});

const generateAlertsFlow = ai.defineFlow(
  {
    name: 'generateAlertsFlow',
    inputSchema: GenerateAlertsInputSchema,
    outputSchema: GenerateAlertsOutputSchema,
  },
  async (input) => {
    const {output} = await prompt(input);
    if (!output) {
      throw new Error('AI failed to generate any alerts.');
    }
    return output;
  }
);
