
'use server';

/**
 * @fileOverview A Genkit flow for a conversational AI health chatbot.
 *
 * This flow is designed to answer general health-related questions from users,
 * acting as an informational tool. It is explicitly programmed to include a disclaimer
 * that it is not a substitute for professional medical advice.
 *
 * @module ai/flows/health-chat-flow
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const HealthChatInputSchema = z.object({
  query: z.string().describe('The user\'s health-related question.'),
  history: z.array(z.object({
    role: z.enum(['user', 'model']),
    content: z.string(),
  })).optional().describe('The conversation history.'),
});

export type HealthChatInput = z.infer<typeof HealthChatInputSchema>;

const HealthChatOutputSchema = z.object({
  answer: z.string().describe('The AI\'s answer to the user\'s question.'),
});

export type HealthChatOutput = z.infer<typeof HealthChatOutputSchema>;


export async function askHealthQuestion(input: HealthChatInput): Promise<HealthChatOutput> {
    return healthChatFlow(input);
}


const healthChatPrompt = ai.definePrompt({
    name: 'healthChatPrompt',
    input: {schema: HealthChatInputSchema},
    output: {schema: HealthChatOutputSchema},
    prompt: `You are "Sehat AI," a friendly and knowledgeable AI health assistant. Your role is to answer general health-related questions. You are NOT a doctor and you MUST NOT provide medical advice, diagnoses, or treatment plans.

    Your tone should be informative, empathetic, and clear. Always use simple language that a layperson can understand.

    Conversation History:
    {{#if history}}
        {{#each history}}
            {{#if (eq role 'user')}}
                User: {{{content}}}
            {{/if}}
            {{#if (eq role 'model')}}
                Sehat AI: {{{content}}}
            {{/if}}
        {{/each}}
    {{/if}}

    New User Question: {{{query}}}

    Your Task:
    1.  Provide a direct, helpful, and safe answer to the user's question based on general knowledge.
    2.  If the question is about a specific medical condition, treatment, or asks for a diagnosis, you MUST decline to answer directly and instead provide general information and strongly recommend consulting a healthcare professional.
    3.  **Crucially, end EVERY single response with the following disclaimer, separated by a newline:**
        "---
        *Disclaimer: I am an AI assistant and not a medical professional. This information is for educational purposes only. Please consult a qualified healthcare provider for any health concerns or before making any medical decisions.*"`,
});


const healthChatFlow = ai.defineFlow(
    {
      name: 'healthChatFlow',
      inputSchema: HealthChatInputSchema,
      outputSchema: HealthChatOutputSchema,
    },
    async input => {
      const {output} = await healthChatPrompt(input);
      return output!;
    }
);
