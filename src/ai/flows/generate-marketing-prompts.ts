// The generateMarketingPrompts flow suggests content creation prompts, trending hashtags, and relevant hashtags
// based on user-defined business information and marketing goals.
// - generateMarketingPrompts - A function that handles the generation of marketing prompts and hashtags.
// - GenerateMarketingPromptsInput - The input type for the generateMarketingPrompts function.
// - GenerateMarketingPromptsOutput - The return type for the generateMarketingPrompts function.
'use server';

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateMarketingPromptsInputSchema = z.object({
  businessNiche: z.string().describe('The niche of the business.'),
  businessProduct: z.string().describe('The product of the business.'),
  brandVoice: z.string().optional().describe('The desired brand voice or personality (e.g., "playful", "professional", "witty").'),
  targetAudience: z.string().optional().describe('Description of the target audience.'),
  marketingGoals: z.string().optional().describe('The primary marketing goals of the business (e.g., brand awareness, lead generation).'),
  uniqueSellingProposition: z.string().optional().describe('What makes the business unique from its competitors.'),
  topic: z.string().optional().describe('A specific topic or theme for the current content generation (e.g., "upcoming holiday sale", "new feature launch").'),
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
  prompt: `You are an expert marketing strategist and social media copywriter. Your task is to generate highly relevant and strategic marketing content based on a comprehensive business profile.

Business Information:
-   Niche: {{{businessNiche}}}
-   Product/Service: {{{businessProduct}}}
-   Brand Voice: {{{brandVoice}}}
-   Target Audience: {{{targetAudience}}}
-   Marketing Goals: {{{marketingGoals}}}
-   Unique Selling Proposition: {{{uniqueSellingProposition}}}
{{#if topic}}
-   Specific Topic for this Content: {{{topic}}}
{{/if}}


Instructions:
1.  **Generate 5 Creative & Strategic Prompts:**
    -   These prompts must be tailored to the business information provided.
    -   Directly address the specified \`marketingGoals\`. For example, if the goal is "lead generation," create prompts that encourage sign-ups or downloads. If the goal is "brand awareness," create prompts that are shareable or spark conversation.
    -   The prompts should resonate with the \`targetAudience\` and leverage the \`uniqueSellingProposition\`.
    -   If a \`topic\` is provided, ensure the prompts are focused on that theme.
    -   The prompts must align with the specified \`brandVoice\`.
    -   Include relevant emojis where appropriate.

2.  **Generate 5 Trending Hashtags:**
    -   These should be highly relevant hashtags for immediate visibility, considering the niche, product, and current social media trends.

3.  **Generate 10 Relevant Evergreen Hashtags:**
    -   These should be suitable for long-term use, covering core topics, the brand's niche, product categories, and audience interests.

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
