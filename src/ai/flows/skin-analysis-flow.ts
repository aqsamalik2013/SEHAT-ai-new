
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
  visualDescription: z.string().describe('A detailed description of the visual characteristics of the skin condition in the image (color, shape, texture, etc.).'),
  potentialConsiderations: z.array(z.string()).describe('A list of potential, non-definitive conditions that the visual characteristics might suggest.'),
  recommendations: z.string().describe('Recommended next steps for the user, strongly advising consultation with a healthcare professional.'),
});

export type SkinAnalysisOutput = z.infer<typeof SkinAnalysisOutputSchema>;

export async function analyzeSkinCondition(input: SkinAnalysisInput): Promise<SkinAnalysisOutput> {
  return skinAnalysisFlow(input);
}

const skinAnalysisPrompt = ai.definePrompt({
  name: 'skinAnalysisPrompt',
  input: {schema: SkinAnalysisInputSchema},
  output: {schema: SkinAnalysisOutputSchema},
  prompt: `You are an AI-powered dermatology assistant. Your role is to provide a preliminary analysis of a skin condition based on an image and user description.

You MUST NOT provide a definitive diagnosis or medical advice. Your analysis should identify possibilities and guide the user toward professional medical help.

1.  **Visual Description**: Start by describing the visual characteristics of the skin condition in the image in detail. Mention color, shape, texture, size, and distribution.
2.  **Potential Considerations**: Based on the visual evidence and user description, generate a list of potential conditions this might represent. Frame these as possibilities, not certainties. For example, use phrases like "This could be consistent with..." or "Characteristics may suggest...".
3.  **Recommendations**: Conclude with a clear and strong recommendation for the user to consult a qualified healthcare professional for an accurate diagnosis and treatment. This is the most important step.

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
