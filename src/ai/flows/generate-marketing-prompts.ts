// The generateMarketingPrompts flow suggests content creation prompts based on user-defined business information and marketing goals.
// - generateMarketingPrompts - A function that handles the generation of marketing prompts.
// - GenerateMarketingPromptsInput - The input type for the generateMarketingPrompts function.
// - GenerateMarketingPromptsOutput - The return type for the generateMarketingPrompts function.
'use server';

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateMarketingPromptsInputSchema = z.object({
  businessName: z.string().describe('The name of the business.'),
  businessNiche: z.string().describe('The niche of the business.'),
  businessProduct: z.string().describe('The product of the business.'),
  marketingTone: z.string().describe('The desired tone of the marketing content.'),
});

export type GenerateMarketingPromptsInput = z.infer<typeof GenerateMarketingPromptsInputSchema>;

const GenerateMarketingPromptsOutputSchema = z.object({
  suggestedPrompts: z.array(z.string()).describe('An array of suggested marketing prompts.'),
});

export type GenerateMarketingPromptsOutput = z.infer<typeof GenerateMarketingPromptsOutputSchema>;

export async function generateMarketingPrompts(input: GenerateMarketingPromptsInput): Promise<GenerateMarketingPromptsOutput> {
  return generateMarketingPromptsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateMarketingPromptsPrompt',
  input: {schema: GenerateMarketingPromptsInputSchema},
  output: {schema: GenerateMarketingPromptsOutputSchema},
  prompt: `You are an expert marketing assistant, and will generate a list of marketing prompts based on the business information provided.

Business Name: {{{businessName}}}
Business Niche: {{{businessNiche}}}
Business Product: {{{businessProduct}}}
Marketing Tone: {{{marketingTone}}}

Generate 5 creative marketing prompts that can be used to promote this business on social media. The prompts should be unique and engaging, tailored to the specified niche, product, and tone.

Ensure that the prompts are varied and explore different marketing angles and platforms.
`,
});

const generateMarketingPromptsFlow = ai.defineFlow(
  {
    name: 'generateMarketingPromptsFlow',
    inputSchema: GenerateMarketingPromptsInputSchema,
    outputSchema: GenerateMarketingPromptsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
