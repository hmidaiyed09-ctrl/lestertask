'use server';

import { parseSchedule as parseScheduleFlow } from '@/ai/flows/parse-availability-flow';
import type { ParseScheduleInput, ParseScheduleOutput } from '@/ai/schemas';

export async function parseSchedule(
  input: ParseScheduleInput,
  apiKey: string
): Promise<{ success: boolean; data?: ParseScheduleOutput; error?: string }> {
  if (!apiKey) {
      return { success: false, error: 'Google AI API Key is required.' };
  }
  try {
    const result = await parseScheduleFlow(input, apiKey);
    return { success: true, data: result };
  } catch (error) {
    console.error('Error in parseSchedule action:', error);
    let errorMessage = 'An unknown error occurred.';
    if (error instanceof Error) {
        if (error.message.includes('API key not valid')) {
            errorMessage = 'Your Google AI API key is not valid. Please check it in the AI Settings and try again.';
        } else {
            errorMessage = error.message;
        }
    }
    return { success: false, error: `Failed to parse schedule: ${errorMessage}` };
  }
}
