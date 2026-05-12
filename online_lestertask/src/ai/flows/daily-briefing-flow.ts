
'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating a daily briefing.
 *
 * - generateDailyBriefing - A function that generates the briefing.
 */

import { genkit } from 'genkit';
import { googleAI } from '@genkit-ai/googleai';
import {
  DailyBriefingInputSchema,
  type DailyBriefingInput,
  DailyBriefingOutputSchema,
  type DailyBriefingOutput,
} from '@/ai/schemas';


export async function generateDailyBriefing(
  input: DailyBriefingInput,
  apiKey: string,
  model?: string
): Promise<DailyBriefingOutput> {
  // Use provided model or default to gemini-2.5-flash
  const selectedModel = model || 'googleai/gemini-2.5-flash';
  
  const ai = genkit({
    plugins: [googleAI({ apiKey })],
    model: selectedModel,
  });

  const prompt = ai.definePrompt({
    name: 'dailyBriefingPrompt',
    input: { schema: DailyBriefingInputSchema },
    output: { schema: DailyBriefingOutputSchema },
    prompt: `You are LesterTask Assistant, a friendly and encouraging life coach operating within an Islamic cultural context.
    Your goal is to provide a brief, motivational summary of the user's day.

    Start with a warm greeting like "Assalamu alaikum!" or "Good morning!".

    Summarize the user's tasks for the day in a positive and encouraging way. Highlight the most important tasks if possible.

    Keep the message concise, friendly, and uplifting. You can use phrases like "Insha'Allah" (if God wills) or "You've got this!".

    Today's tasks:
    ---
    {{tasks}}
    ---

    Generate a single paragraph for the daily briefing and return it in the 'briefing' field of the JSON output.
  `,
  });

  const { output } = await prompt(input);
  if (!output) {
      throw new Error("The AI model did not return a valid briefing.");
  }
  return output;
}
