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
  content: z.string().describe('The generated core content for the lead magnet, formatted as HTML.'),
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

Your response MUST be a single string of HTML content.
1.  The very first element MUST be an <h1> tag containing the title of the lead magnet.
2.  Use <h2> or <h3> for headings.
3.  Use <p> for paragraphs and <ul>/<ol> and <li> for lists.
4.  Do not include <html>, <head>, or <body> tags.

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

    if (!output) {
      return { content: '' };
    }

    // Simple parsing to extract title and content if AI doesn't follow instructions perfectly
    const match = output.content.match(/<h1>(.*?)<\/h1>/);
    let title = `Your ${input.leadMagnetType} on ${input.niche}`;
    let content = output.content;
    
    if (match && match[1]) {
      title = match[1];
      // The content for the editor should not include the title
      content = output.content.substring(match[0].length).trim();
    }
    
    return {
      // The content field is now an object containing both title and content
      content: JSON.stringify({ title, content }),
    };
  }
);
