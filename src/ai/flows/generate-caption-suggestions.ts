
'use server';
/**
 * @fileOverview Provides AI-generated caption suggestions for social media posts.
 *
 * - generateCaptionSuggestions - A function that generates caption ideas.
 * - GenerateCaptionSuggestionsInput - The input type for the generateCaptionSuggestions function.
 * - GenerateCaptionSuggestionsOutput - The return type for the generateCaptionSuggestions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateCaptionSuggestionsInputSchema = z.object({
  businessNiche: z.string().describe('The niche of the business.'),
  businessProduct: z.string().describe('The main product or service offered by the business.'),
  brandVoice: z.string().optional().describe('The desired brand voice or personality (e.g., "playful", "professional", "witty").'),
  imageDescription: z.string().optional().describe('A brief description of the image content to provide context for the caption.'),
});
export type GenerateCaptionSuggestionsInput = z.infer<typeof GenerateCaptionSuggestionsInputSchema>;

const GenerateCaptionSuggestionsOutputSchema = z.object({
  suggestedCaptions: z.array(z.string().describe('A single, ready-to-use social media caption suggestion.'))
    .describe('An array of 3-5 distinct caption suggestions.'),
});
export type GenerateCaptionSuggestionsOutput = z.infer<typeof GenerateCaptionSuggestionsOutputSchema>;

export async function generateCaptionSuggestions(input: GenerateCaptionSuggestionsInput): Promise<GenerateCaptionSuggestionsOutput> {
  return generateCaptionSuggestionsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateCaptionSuggestionsPrompt',
  input: {schema: GenerateCaptionSuggestionsInputSchema},
  output: {schema: GenerateCaptionSuggestionsOutputSchema},
  prompt: `You are an expert social media copywriter. Based on the provided business and image context, generate 3-5 engaging and distinct social media captions.

Business Information:
-   Niche: {{{businessNiche}}}
-   Product/Service: {{{businessProduct}}}
-   Brand Voice: {{{brandVoice}}}

Image Context:
-   Description of Image: {{{imageDescription}}}

Instructions:
1.  Create 3-5 unique captions.
2.  Each caption should align with the specified brand voice.
3.  The captions should be relevant to the business and the image provided.
4.  Include relevant emojis where appropriate.
5.  Suggest a few relevant hashtags at the end of each caption.
6.  Ensure the output is a JSON object with a single key "suggestedCaptions" containing an array of strings.
`,
});

const generateCaptionSuggestionsFlow = ai.defineFlow(
  {
    name: 'generateCaptionSuggestionsFlow',
    inputSchema: GenerateCaptionSuggestionsInputSchema,
    outputSchema: GenerateCaptionSuggestionsOutputSchema,
  },
  async (input) => {
    const {output} = await prompt(input);
    if (!output || !output.suggestedCaptions?.length) {
      throw new Error('AI failed to generate any caption suggestions.');
    }
    return output;
  }
);
