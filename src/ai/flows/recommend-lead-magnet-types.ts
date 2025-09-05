'use server';

/**
 * @fileOverview Recommends lead magnet types based on the selected niche.
 *
 * - recommendLeadMagnetTypes - A function that recommends lead magnet types.
 * - RecommendLeadMagnetTypesInput - The input type for the recommendLeadMagnetTypes function.
 * - RecommendLeadMagnetTypesOutput - The return type for the recommendLeadMagnetTypes function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const RecommendLeadMagnetTypesInputSchema = z.object({
  niche: z.string().describe('The selected niche for the lead magnet.'),
});
export type RecommendLeadMagnetTypesInput = z.infer<typeof RecommendLeadMagnetTypesInputSchema>;

const RecommendLeadMagnetTypesOutputSchema = z.object({
  leadMagnetTypes: z
    .array(z.object({type: z.string(), reasoning: z.string()}))
    .describe('An array of recommended lead magnet types with reasoning.'),
});
export type RecommendLeadMagnetTypesOutput = z.infer<typeof RecommendLeadMagnetTypesOutputSchema>;

export async function recommendLeadMagnetTypes(
  input: RecommendLeadMagnetTypesInput
): Promise<RecommendLeadMagnetTypesOutput> {
  return recommendLeadMagnetTypesFlow(input);
}

const prompt = ai.definePrompt({
  name: 'recommendLeadMagnetTypesPrompt',
  input: {schema: RecommendLeadMagnetTypesInputSchema},
  output: {schema: RecommendLeadMagnetTypesOutputSchema},
  prompt: `You are an expert marketing assistant. Based on the niche, you will make recommendations of lead magnet types.

Niche: {{{niche}}}

Consider these common lead magnet types:
- Checklist
- Guide
- Cheat Sheet
- Template
- Ebook
- Whitepaper
- Case Study
- Free Tool
- Webinar

For each lead magnet type, suggest whether it would be appropriate for the niche. Include a short sentence of reasoning.

Return your answer as a JSON array of objects with "type" and "reasoning" keys. For example:

[
  {
    "type": "Checklist",
    "reasoning": "A checklist can provide a quick and actionable resource for users in the niche."
  },
  {
    "type": "Guide",
    "reasoning": "A guide can provide in-depth information and establish you as an authority in the niche."
  }
]
`,
});

const recommendLeadMagnetTypesFlow = ai.defineFlow(
  {
    name: 'recommendLeadMagnetTypesFlow',
    inputSchema: RecommendLeadMagnetTypesInputSchema,
    outputSchema: RecommendLeadMagnetTypesOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
