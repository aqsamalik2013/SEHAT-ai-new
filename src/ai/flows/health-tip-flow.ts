
'use server';

/**
 * @fileOverview A Genkit flow for generating a personalized health tip.
 *
 * This flow takes user profile information (age, gender, weight, height)
 * and generates a relevant, actionable health tip.
 *
 * @module ai/flows/health-tip-flow
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { calculateBMI } from '@/lib/utils';

const HealthTipInputSchema = z.object({
  age: z.number().describe('The age of the user.'),
  gender: z.string().describe('The gender of the user.'),
  weight: z.number().describe('The weight of the user in kilograms.'),
  height: z.number().describe('The height of the user in centimeters.'),
});

export type HealthTipInput = z.infer<typeof HealthTipInputSchema>;

const HealthTipOutputSchema = z.object({
  tip: z.string().describe('A concise, actionable, and personalized health tip.'),
});

export type HealthTipOutput = z.infer<typeof HealthTipOutputSchema>;

export async function getHealthTip(input: HealthTipInput): Promise<HealthTipOutput> {
  return healthTipFlow(input);
}

const healthTipPrompt = ai.definePrompt({
  name: 'healthTipPrompt',
  input: { schema: z.object({ 
    age: z.number(), 
    gender: z.string(), 
    bmiCategory: z.string() 
  })},
  output: { schema: HealthTipOutputSchema },
  prompt: `You are an AI wellness coach. Your goal is to provide a single, actionable, and encouraging health tip based on a user's profile. The tip should be concise (around 1-2 sentences) and easy to understand.

  User Profile:
  - Age: {{age}}
  - Gender: {{gender}}
  - BMI Category: {{bmiCategory}}

  Based on this profile, generate one unique and helpful health tip. Focus on general wellness, fitness, nutrition, or mental health. Avoid making medical claims or giving prescriptive advice.
  
  Example for Overweight: "Taking a brisk 15-minute walk after your largest meal can help with digestion and blood sugar control."
  Example for Healthy Weight: "Adding just one more serving of vegetables to your daily diet can boost your vitamin and fiber intake."
  Example for Underweight: "Incorporating healthy fats like avocado or a handful of almonds into your snacks can be a great way to increase calorie intake."
  `,
});

const healthTipFlow = ai.defineFlow(
  {
    name: 'healthTipFlow',
    inputSchema: HealthTipInputSchema,
    outputSchema: HealthTipOutputSchema,
  },
  async (input) => {
    // Calculate BMI to provide more context to the model
    const { category } = calculateBMI(input.weight, input.height);

    const { output } = await healthTipPrompt({
        age: input.age,
        gender: input.gender,
        bmiCategory: category,
    });
    
    return output!;
  }
);
