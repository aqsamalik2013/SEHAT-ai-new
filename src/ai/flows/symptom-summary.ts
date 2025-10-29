'use server';

/**
 * @fileOverview Summarizes the user's symptoms, allergies, and medical history.
 * 
 * - symptomSummary - A function that handles the summarization process.
 * - SymptomSummaryInput - The input type for the symptomSummary function.
 * - SymptomSummaryOutput - The return type for the symptomSummary function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SymptomSummaryInputSchema = z.object({
  symptoms: z.string().describe('The symptoms entered by the user.'),
  allergies: z.string().optional().describe('The allergies entered by the user.'),
  medicalHistory: z.string().optional().describe('The medical history entered by the user.'),
});
export type SymptomSummaryInput = z.infer<typeof SymptomSummaryInputSchema>;

const SymptomSummaryOutputSchema = z.object({
  summary: z.string().describe('A concise summary of the symptoms, allergies, and medical history.'),
});
export type SymptomSummaryOutput = z.infer<typeof SymptomSummaryOutputSchema>;

export async function symptomSummary(input: SymptomSummaryInput): Promise<SymptomSummaryOutput> {
  return symptomSummaryFlow(input);
}

const prompt = ai.definePrompt({
  name: 'symptomSummaryPrompt',
  input: {schema: SymptomSummaryInputSchema},
  output: {schema: SymptomSummaryOutputSchema},
  prompt: `You are a medical professional summarizing patient information.

  Summarize the following symptoms, allergies, and medical history into a concise and easily understandable summary.\n\n  Symptoms: {{{symptoms}}}\n  Allergies: {{{allergies}}}\n  Medical History: {{{medicalHistory}}}\n\n  Summary: `,
});

const symptomSummaryFlow = ai.defineFlow(
  {
    name: 'symptomSummaryFlow',
    inputSchema: SymptomSummaryInputSchema,
    outputSchema: SymptomSummaryOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
