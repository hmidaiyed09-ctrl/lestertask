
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
import { telegramService } from '@/lib/telegram';


export async function generateDailyBriefing(
  input: DailyBriefingInput,
  apiKey: string
): Promise<DailyBriefingOutput> {
  const ai = genkit({
    plugins: [googleAI({ apiKey })],
    model: 'googleai/gemini-1.5-flash',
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

  // Send Telegram notification if enabled
  try {
    // Get the chat ID from localStorage (server-side simulation)
    // In a real implementation, you would get this from a database or user settings
    let chatId = '';

    // For server-side, we need to fetch the chat ID from a database or user settings
    // This is a placeholder - in production, you'd retrieve this from your user management system
    if (typeof window !== 'undefined') {
      chatId = localStorage.getItem('telegramChatId') || '';
    }

    // If we have a chat ID, send the notification
    if (chatId) {
      await telegramService.sendDailyBriefing(output.briefing);
    }
  } catch (error) {
    console.error('Failed to send Telegram notification:', error);
    // Don't throw error here, just log it so the briefing still works even if Telegram fails
  }

  return output;
}
