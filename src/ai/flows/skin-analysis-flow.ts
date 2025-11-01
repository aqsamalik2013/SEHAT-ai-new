
'use server';

/**
 * @fileOverview This file defines a Genkit flow for analyzing user-provided images of skin conditions.
 *
 * The flow takes an image data URI and a text prompt, and uses a multimodal model to provide a visual analysis.
 *
 * @module ai/flows/skin-analysis-flow
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SkinAnalysisInputSchema = z.object({
  imageDataUri: z.string().describe("A photo of a skin condition, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."),
  prompt: z.string().describe('A detailed description of the skin condition and any related symptoms.'),
});

export type SkinAnalysisInput = z.infer<typeof SkinAnalysisInputSchema>;

const SkinAnalysisOutputSchema = z.object({
  analysis: z.string().describe('An AI-powered visual analysis of the skin condition in the image.'),
});

export type SkinAnalysisOutput = z.infer<typeof SkinAnalysisOutputSchema>;

export async function analyzeSkinCondition(input: SkinAnalysisInput): Promise<SkinAnalysisOutput> {
  return skinAnalysisFlow(input);
}

const skinAnalysisPrompt = ai.definePrompt({
  name: 'skinAnalysisPrompt',
  input: {schema: SkinAnalysisInputSchema},
  output: {schema: SkinAnalysisOutputSchema},
  prompt: `You are an AI-powered dermatology assistant. Your role is to provide a visual analysis of a skin condition based on an image and user description.

You MUST NOT provide a diagnosis or medical advice. Your analysis should be purely descriptive.

1.  Start by describing the visual characteristics of the skin condition in the image. Mention things like color, shape, texture, size, and distribution if visible.
2.  Incorporate the user's text description to add context to your visual analysis.
3.  Conclude with a very clear and strong disclaimer that this is not a medical diagnosis and the user must consult a qualified healthcare professional for any health concerns.

User's Description: {{{prompt}}}
Image: {{media url=imageDataUri}}`,
});

const skinAnalysisFlow = ai.defineFlow(
  {
    name: 'skinAnalysisFlow',
    inputSchema: SkinAnalysisInputSchema,
    outputSchema: SkinAnalysisOutputSchema,
    model: 'googleai/gemini-2.5-flash',
  },
  async input => {
    const {output} = await skinAnalysisPrompt(input);
    return output!;
  }
);
