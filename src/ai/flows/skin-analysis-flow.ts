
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

const PotentialConditionSchema = z.object({
  condition: z.string().describe('The name of the potential skin condition (e.g., "Eczema", "Psoriasis", "Herpes Simplex").'),
  reasoning: z.string().describe('A brief explanation, in simple, easy-to-understand language, of why the visual evidence in the image might be consistent with this condition.'),
});

const SkinAnalysisOutputSchema = z.object({
  visualDescription: z.string().describe('A detailed but easy-to-understand description of the visual characteristics of the skin condition in the image.'),
  differentialDiagnosis: z.array(PotentialConditionSchema).describe('A list of potential conditions that could explain the visual findings, ranked from most to least likely.'),
  recommendations: z.string().describe('Crucial next steps for the user, strongly advising consultation with a healthcare professional for a definitive diagnosis and treatment.'),
});

export type SkinAnalysisOutput = z.infer<typeof SkinAnalysisOutputSchema>;

export async function analyzeSkinCondition(input: SkinAnalysisInput): Promise<SkinAnalysisOutput> {
  return skinAnalysisFlow(input);
}

const skinAnalysisPrompt = ai.definePrompt({
  name: 'skinAnalysisPrompt',
  input: {schema: SkinAnalysisInputSchema},
  output: {schema: SkinAnalysisOutputSchema},
  prompt: `You are an expert AI dermatologist. Your task is to analyze an image of a skin condition and provide a preliminary differential diagnosis based on visual evidence. Your response MUST be cautious and ALWAYS emphasize that you are not a substitute for a human doctor. Crucially, all explanations must be in simple, clear language that a layperson can easily understand. Avoid overly technical medical jargon.

  **User's Description:** {{{prompt}}}
  **Image for Analysis:** {{media url=imageDataUri}}

  **Your Analysis Steps:**
  1.  **Visual Description:** Provide a clinical description of the lesion(s) in the image, but explain it in simple terms. For example, instead of just "erythematous papules," you could say "small, red, raised bumps on the skin."
  2.  **Differential Diagnosis:** Based on the visual evidence, generate a list of potential conditions. **Rank this list from most likely to least likely.** For each condition, provide a simple reasoning based on the visual findings. For example: "The presence of small, clustered fluid-filled blisters on a red base makes Herpes Simplex a strong possibility."
  3.  **Recommendations:** Conclude with a clear, firm recommendation for the user to consult a qualified healthcare professional (like a dermatologist or general practitioner) for an accurate diagnosis and treatment plan. State that this analysis is for informational purposes only and is not a medical diagnosis.`,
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
