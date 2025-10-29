'use server';

/**
 * @fileOverview This file defines a Genkit flow for analyzing user-provided symptoms and providing an AI-powered analysis.
 *
 * The flow takes symptom descriptions, allergies, and medical history as input and returns a potential diagnosis and recommended actions.
 *
 * @module ai/ai-symptom-analysis
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SymptomAnalysisInputSchema = z.object({
  symptoms: z.string().describe('A detailed description of the symptoms experienced by the user.'),
  allergies: z.string().optional().describe('Any known allergies the user has.'),
  medicalHistory: z.string().optional().describe('Relevant medical history of the user.'),
});

export type SymptomAnalysisInput = z.infer<typeof SymptomAnalysisInputSchema>;

const SymptomAnalysisOutputSchema = z.object({
  analysis: z.string().describe('An AI-powered analysis of the potential conditions based on the symptoms.'),
  recommendations: z.string().describe('Recommended actions based on the analysis, such as seeking medical advice or lifestyle changes.'),
});

export type SymptomAnalysisOutput = z.infer<typeof SymptomAnalysisOutputSchema>;

export async function analyzeSymptoms(input: SymptomAnalysisInput): Promise<SymptomAnalysisOutput> {
  return analyzeSymptomsFlow(input);
}

const analyzeSymptomsPrompt = ai.definePrompt({
  name: 'analyzeSymptomsPrompt',
  input: {schema: SymptomAnalysisInputSchema},
  output: {schema: SymptomAnalysisOutputSchema},
  prompt: `You are an AI-powered health assistant that analyzes user-provided symptoms, allergies, and medical history to provide potential diagnoses and recommended actions.

  Symptoms: {{{symptoms}}}
  Allergies: {{{allergies}}}
  Medical History: {{{medicalHistory}}}

  Based on the information provided, generate an analysis of potential conditions and recommend appropriate actions.  Be professional, helpful and err on the side of caution in your recommendations.
  Limit the analysis to 200 words.
  `,
});

const analyzeSymptomsFlow = ai.defineFlow(
  {
    name: 'analyzeSymptomsFlow',
    inputSchema: SymptomAnalysisInputSchema,
    outputSchema: SymptomAnalysisOutputSchema,
  },
  async input => {
    const {output} = await analyzeSymptomsPrompt(input);
    return output!;
  }
);
