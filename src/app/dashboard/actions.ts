
'use server';

import { generateDailyBriefing } from '@/ai/flows/daily-briefing-flow';
import type { DailyBriefingInput, DailyBriefingOutput } from '@/ai/schemas';

export async function getDailyBriefing(
  input: DailyBriefingInput,
  apiKey: string
): Promise<{ success: boolean; data?: DailyBriefingOutput; error?: string }> {
  if (!apiKey) {
      return { success: false, error: 'API Key not configured.' };
  }
  try {
    const result = await generateDailyBriefing(input, apiKey);
    return { success: true, data: result };
  } catch (error) {
    console.error('Error in getDailyBriefing action:', error);
    let errorMessage = 'An unknown error occurred.';
    if (error instanceof Error) {
        errorMessage = error.message;
    }
    return { success: false, error: `Failed to generate daily briefing: ${errorMessage}` };
  }
}
