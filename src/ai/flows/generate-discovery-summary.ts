
'use server';
/**
 * @fileOverview Generates a SWOT-lite strategic summary based on user-provided discovery questionnaire answers.
 *
 * - generateDiscoverySummary - A function that takes questionnaire inputs and returns an AI-generated summary.
 * - GenerateDiscoverySummaryInput - The input type for the generateDiscoverySummary function.
 * - GenerateDiscoverySummaryOutput - The return type for the generateDiscoverySummary function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

export const GenerateDiscoverySummaryInputSchema = z.object({
  brandStory: z.string().describe("The user's description of their brand's story and history."),
  marketPosition: z.string().describe("The user's description of their current market position and target audience."),
  competitors: z.string().describe("The user's description of their key competitors, including their perceived strengths and weaknesses."),
  pastMarketing: z.string().describe("The user's reflection on their past marketing efforts, successes, and failures."),
  resources: z.string().describe("The user's overview of available internal resources (team, skills) and approximate marketing budget or expectations."),
});
export type GenerateDiscoverySummaryInput = z.infer<typeof GenerateDiscoverySummaryInputSchema>;

export const GenerateDiscoverySummaryOutputSchema = z.object({
  overallSummary: z.string().describe("A brief (2-3 sentences) overall assessment of the business's current strategic standing based on the inputs."),
  strengths: z.string().describe("A list of 2-3 key strengths identified from the inputs. Each strength should be a short phrase or sentence."),
  weaknesses: z.string().describe("A list of 2-3 key weaknesses identified from the inputs. Each weakness should be a short phrase or sentence."),
  opportunities: z.string().describe("A list of 2-3 potential opportunities identified or implied by the inputs. Each opportunity should be a short phrase or sentence."),
  threats: z.string().describe("A list of 2-3 potential threats identified or implied by the inputs. Each threat should be a short phrase or sentence."),
});
export type GenerateDiscoverySummaryOutput = z.infer<typeof GenerateDiscoverySummaryOutputSchema>;

export async function generateDiscoverySummary(input: GenerateDiscoverySummaryInput): Promise<GenerateDiscoverySummaryOutput> {
  return generateDiscoverySummaryFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateDiscoverySummaryPrompt',
  input: {schema: GenerateDiscoverySummaryInputSchema},
  output: {schema: GenerateDiscoverySummaryOutputSchema},
  prompt: `You are an expert marketing strategist and business analyst.
The user has provided the following information from a discovery questionnaire:

Brand Story & History:
{{{brandStory}}}

Market Position & Target Audience:
{{{marketPosition}}}

Key Competitors:
{{{competitors}}}

Past Marketing Efforts:
{{{pastMarketing}}}

Available Resources & Budget Overview:
{{{resources}}}

Based on ALL the information provided above, please generate a concise strategic summary. Your analysis should include:
1.  **Overall Summary:** A brief (2-3 sentences) overall assessment of the business's current strategic standing.
2.  **Strengths:** Identify 2-3 key strengths. These should be inherent advantages or positive aspects evident from the user's input. (e.g., "Strong brand mission", "Clear target audience definition", "Unique product offering noted in market position").
3.  **Weaknesses:** Identify 2-3 key weaknesses or areas for improvement. These might be gaps, challenges mentioned, or areas not well-defined. (e.g., "Limited marketing budget mentioned", "Past marketing efforts had mixed results", "Competitor landscape seems challenging").
4.  **Opportunities:** Identify 2-3 potential opportunities. These could be untapped market segments, leveraging stated strengths, or addressing competitor weaknesses. (e.g., "Explore content marketing for X audience based on brand story", "Differentiate further from competitor Y's weakness", "Leverage positive past marketing experiences in new channels").
5.  **Threats:** Identify 2-3 potential threats. These could be competitor actions, market shifts implied, or resource limitations. (e.g., "Strong competition identified", "Potential for changing customer needs in niche", "Budget constraints may limit campaign scale").

Present each of the Strengths, Weaknesses, Opportunities, and Threats as concise bullet points or short phrases. Be analytical and insightful, drawing directly from the provided text.
Return the output in the specified JSON format.
`,
});

const generateDiscoverySummaryFlow = ai.defineFlow(
  {
    name: 'generateDiscoverySummaryFlow',
    inputSchema: GenerateDiscoverySummaryInputSchema,
    outputSchema: GenerateDiscoverySummaryOutputSchema,
  },
  async (input) => {
    const {output} = await prompt(input);
    if (!output) {
      throw new Error('AI failed to generate discovery summary.');
    }
    return output;
  }
);
