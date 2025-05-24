
'use server';
/**
 * @fileOverview Provides AI-generated audience insights including marketing channels, content themes, and specific content ideas.
 *
 * - generateAudienceInsights - A function that generates marketing strategy insights.
 * - GenerateAudienceInsightsInput - The input type for the generateAudienceInsights function.
 * - GenerateAudienceInsightsOutput - The return type for the generateAudienceInsights function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateAudienceInsightsInputSchema = z.object({
  businessNiche: z.string().describe('The niche of the business.'),
  businessProduct: z.string().describe('The main product or service offered by the business.'),
  targetAudience: z.string().optional().describe('Description of the target audience (demographics, psychographics).'),
  audiencePainPoints: z.string().optional().describe('The pain points and needs of the target audience.'),
  marketingGoals: z.string().optional().describe('The primary marketing goals of the business (e.g., brand awareness, lead generation).'),
  brandVoice: z.string().optional().describe('The desired brand voice or personality.'),
});
export type GenerateAudienceInsightsInput = z.infer<typeof GenerateAudienceInsightsInputSchema>;

const GenerateAudienceInsightsOutputSchema = z.object({
  suggestedMarketingChannels: z.array(
    z.object({
      channelName: z.string().describe('The name of the marketing channel, e.g., Instagram, TikTok, LinkedIn, Blog, Email Newsletter.'),
      reasoning: z.string().describe('A brief explanation (1-2 sentences) why this channel is suitable for the business and target audience.'),
      priority: z.enum(['High', 'Medium', 'Low']).describe('The suggested priority for focusing on this channel.'),
    })
  ).describe('An array of 2-4 suggested marketing channels with reasoning and priority.'),
  contentThemeSuggestions: z.array(
    z.string().describe('An overarching content theme or pillar, e.g., "Sustainable Living Tips", "Behind-the-Scenes of Product Creation", "Customer Success Stories".')
  ).describe('An array of 3-5 content theme suggestions.'),
  specificContentIdeas: z.array(
    z.object({
      idea: z.string().describe('A concrete content idea, e.g., "Tutorial: 5 ways to use our product", "Interview with an industry expert on [relevant topic]", "Run a contest asking users to share their experiences with [product/niche]."'),
      targetChannel: z.string().describe('The most suitable marketing channel from the suggested list for this specific idea.'),
      contentType: z.string().describe('The format of the content, e.g., "Short Video", "Blog Post", "Carousel Post", "Infographic", "Podcast Snippet".'),
      callToActionExample: z.string().optional().describe('An example call to action for this content idea.'),
    })
  ).describe('An array of 3-5 specific content ideas with target channel, type, and an optional CTA.'),
});
export type GenerateAudienceInsightsOutput = z.infer<typeof GenerateAudienceInsightsOutputSchema>;

export async function generateAudienceInsights(input: GenerateAudienceInsightsInput): Promise<GenerateAudienceInsightsOutput> {
  return generateAudienceInsightsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateAudienceInsightsPrompt',
  input: {schema: GenerateAudienceInsightsInputSchema},
  output: {schema: GenerateAudienceInsightsOutputSchema},
  prompt: `You are an expert marketing strategist AI. Based on the provided business information, generate actionable audience insights.

Business Information:
Niche: {{{businessNiche}}}
Product/Service: {{{businessProduct}}}
{{#if targetAudience}}Target Audience: {{{targetAudience}}}{{/if}}
{{#if audiencePainPoints}}Audience Pain Points: {{{audiencePainPoints}}}{{/if}}
{{#if marketingGoals}}Marketing Goals: {{{marketingGoals}}}{{/if}}
{{#if brandVoice}}Brand Voice: {{{brandVoice}}}{{/if}}

Instructions:
1.  **Suggested Marketing Channels:** Recommend 2-4 key marketing channels. For each channel:
    *   Provide its name (e.g., Instagram, TikTok, LinkedIn, Blog, Email Newsletter, YouTube).
    *   Explain briefly (1-2 sentences) why it's suitable given the business details.
    *   Assign a priority (High, Medium, Low).
2.  **Content Theme Suggestions:** Suggest 3-5 overarching content themes or pillars that would resonate with the target audience and align with the brand. These should be broad enough to generate multiple pieces of content.
3.  **Specific Content Ideas:** Provide 3-5 concrete content ideas. For each idea:
    *   Describe the content idea.
    *   Specify the most suitable target marketing channel (from your suggested list).
    *   Suggest a content type/format (e.g., Short Video, Blog Post, Carousel Post, Infographic).
    *   Optionally, provide an example call to action for this idea.

Return the output in the specified JSON format. Ensure the reasoning and ideas are tailored and actionable.
Focus on quality and relevance over quantity.
`,
});

const generateAudienceInsightsFlow = ai.defineFlow(
  {
    name: 'generateAudienceInsightsFlow',
    inputSchema: GenerateAudienceInsightsInputSchema,
    outputSchema: GenerateAudienceInsightsOutputSchema,
  },
  async (input) => {
    const {output} = await prompt(input);
    // Basic validation or transformation if needed, though Zod schema handles structure
    if (!output) {
      throw new Error('AI failed to generate audience insights.');
    }
    return output;
  }
);
