'use server';
/**
 * @fileOverview Generates the core content for a lead magnet, including how-to steps.
 *
 * - generateCoreLeadMagnetContent - A function that generates the core content for a lead magnet.
 * - GenerateCoreLeadMagnetContentInput - The input type for the generateCoreLeadMagnetContent function.
 * - GenerateCoreLeadMagnetContentOutput - The return type for the generateCoreLeadMagnetContent function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateCoreLeadMagnetContentInputSchema = z.object({
  niche: z.string().describe('The selected niche for the lead magnet.'),
  leadMagnetType: z.string().describe('The type of lead magnet (e.g., checklist, guide, cheat sheet).'),
});
export type GenerateCoreLeadMagnetContentInput = z.infer<typeof GenerateCoreLeadMagnetContentInputSchema>;

const GenerateCoreLeadMagnetContentOutputSchema = z.object({
  content: z.string().describe('The generated core content for the lead magnet, including how-to steps.'),
});
export type GenerateCoreLeadMagnetContentOutput = z.infer<typeof GenerateCoreLeadMagnetContentOutputSchema>;

export async function generateCoreLeadMagnetContent(input: GenerateCoreLeadMagnetContentInput): Promise<GenerateCoreLeadMagnetContentOutput> {
  return generateCoreLeadMagnetContentFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateCoreLeadMagnetContentPrompt',
  input: {schema: GenerateCoreLeadMagnetContentInputSchema},
  output: {schema: GenerateCoreLeadMagnetContentOutputSchema},
  prompt: `You are an expert in creating compelling lead magnets.

You will generate the core content for a lead magnet of type "{{leadMagnetType}}" in the niche "{{niche}}". The content should include how-to steps and be structured in a way that is easy to read and follow.

Niche: {{niche}}
Lead Magnet Type: {{leadMagnetType}}

Content:`,
});

const generateCoreLeadMagnetContentFlow = ai.defineFlow(
  {
    name: 'generateCoreLeadMagnetContentFlow',
    inputSchema: GenerateCoreLeadMagnetContentInputSchema,
    outputSchema: GenerateCoreLeadMagnetContentOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
