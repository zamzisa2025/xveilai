
// The generateMarketingPrompts flow suggests content creation prompts, trending hashtags, and relevant hashtags
// based on user-defined business information and marketing goals.
// - generateMarketingPrompts - A function that handles the generation of marketing prompts and hashtags.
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
  suggestedPrompts: z.array(z.string()).describe('An array of 5 suggested marketing prompts.'),
  trendingHashtags: z.array(z.string()).describe('An array of 5 suggested trending hashtags relevant to the business and current trends.'),
  relevantHashtags: z.array(z.string()).describe('An array of 10 suggested generally relevant hashtags for long-term use for the business.'),
});

export type GenerateMarketingPromptsOutput = z.infer<typeof GenerateMarketingPromptsOutputSchema>;

export async function generateMarketingPrompts(input: GenerateMarketingPromptsInput): Promise<GenerateMarketingPromptsOutput> {
  return generateMarketingPromptsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateMarketingPromptsPrompt',
  input: {schema: GenerateMarketingPromptsInputSchema},
  output: {schema: GenerateMarketingPromptsOutputSchema},
  prompt: `You are an expert marketing assistant. Based on the business information provided, you will generate a list of marketing prompts, trending hashtags, and relevant hashtags.

Business Name: {{{businessName}}}
Business Niche: {{{businessNiche}}}
Business Product: {{{businessProduct}}}
Marketing Tone: {{{marketingTone}}}

Follow these instructions precisely:
1. Generate 5 creative marketing prompts that can be used to promote this business on social media. The prompts should be unique, engaging, tailored to the specified niche, product, and tone. Ensure the prompts are varied and explore different marketing angles and platforms.
2. Generate 5 trending hashtags that are currently highly relevant to this business, its niche, and prevailing social media trends. These should be hashtags that can boost immediate visibility.
3. Generate 10 generally relevant hashtags suitable for ongoing use for this business. These should cover core topics, product categories, and target audience interests.

Return the output in the specified JSON format.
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

