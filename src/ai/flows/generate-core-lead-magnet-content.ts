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

You will generate the core content for a lead magnet of type "{{leadMagnetType}}" in the niche "{{niche}}". The content should be comprehensive and detailed, aiming for a word count of at least 800 words to ensure it's valuable and spans multiple pages.

Your response MUST be formatted as follows:
1.  The very first line MUST be the title of the lead magnet.
2.  Use '###' for headings (e.g., '### Step 1: Do this'). Do not include any other markdown like bolding or asterisks.
3.  Use '- ' for list items.
4.  Ensure there are two newlines between the title and the first line of content.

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
