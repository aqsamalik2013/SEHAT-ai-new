'use server';

/**
 * @fileOverview This file defines a Genkit flow for analyzing user-uploaded medical reports.
 *
 * The flow takes an image of a medical report (e.g., X-ray, blood test results) and a text prompt,
 * and uses a multimodal model to provide a simplified explanation of the report's contents.
 *
 * @module ai/flows/report-analysis-flow
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ReportAnalysisInputSchema = z.object({
  imageDataUri: z.string().describe("A photo of a medical report, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."),
  prompt: z.string().optional().describe('Any specific questions or context the user has about the report.'),
});

export type ReportAnalysisInput = z.infer<typeof ReportAnalysisInputSchema>;

const FindingSchema = z.object({
    finding: z.string().describe('A single key observation from the report.'),
    explanation: z.string().describe('A simple, clear explanation of what this finding means.'),
    implication: z.string().describe('What this finding might imply for the user\'s health, explained cautiously.'),
});

const ReportAnalysisOutputSchema = z.object({
  reportType: z.string().describe('The type of medical report identified (e.g., "Chest X-ray", "Complete Blood Count (CBC)", "MRI of the Knee").'),
  overallSummary: z.string().describe('A high-level, easy-to-understand summary of the report\'s main conclusions.'),
  keyFindings: z.array(FindingSchema).describe('A list of the most important findings from the report, explained in simple terms.'),
  nextSteps: z.string().describe('A clear, firm recommendation for the user to discuss these results with their healthcare provider for an official interpretation and treatment plan.'),
});

export type ReportAnalysisOutput = z.infer<typeof ReportAnalysisOutputSchema>;

export async function analyzeMedicalReport(input: ReportAnalysisInput): Promise<ReportAnalysisOutput> {
  return reportAnalysisFlow(input);
}

const reportAnalysisPrompt = ai.definePrompt({
  name: 'reportAnalysisPrompt',
  input: {schema: ReportAnalysisInputSchema},
  output: {schema: ReportAnalysisOutputSchema},
  prompt: `You are an expert AI medical assistant with specialist knowledge in radiology and pathology. Your task is to analyze an image of a medical report and explain its findings in simple, clear language that a layperson can easily understand. Your response MUST be cautious and ALWAYS emphasize that you are not a substitute for a human doctor and this is not a medical diagnosis.

  **User's Question (Optional):** {{{prompt}}}
  **Image of Report for Analysis:** {{media url=imageDataUri}}

  **Your Analysis Steps:**
  1.  **Identify Report Type:** First, determine the type of medical report (e.g., "Chest X-ray," "Blood Test Results," "MRI Scan").
  2.  **Overall Summary:** Provide a concise, high-level summary of the report's main conclusion. For example, "This X-ray report suggests that there are no signs of a break or fracture in the wrist." or "These blood test results show a slightly high cholesterol level."
  3.  **Key Findings:** Identify the most significant findings in the report. For each finding, explain what was observed and what it means in simple terms. Avoid jargon. For example, instead of "No evidence of acute cardiopulmonary disease," say "The report indicates that your heart and lungs appear to be normal." For a fracture, you might say, "There is a clear line showing a break in the radius bone of the forearm."
  4.  **Next Steps:** Conclude with a clear, firm recommendation for the user to consult a qualified healthcare professional. State that this analysis is for informational purposes only and an official interpretation must come from their doctor, who can consider their full medical history.`,
});


const reportAnalysisFlow = ai.defineFlow(
  {
    name: 'reportAnalysisFlow',
    inputSchema: ReportAnalysisInputSchema,
    outputSchema: ReportAnalysisOutputSchema,
    model: 'googleai/gemini-2.5-flash',
  },
  async input => {
    const {output} = await reportAnalysisPrompt(input);
    return output!;
  }
);
