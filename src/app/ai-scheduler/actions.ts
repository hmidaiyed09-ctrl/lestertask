
'use server';

import { generateProjectPlan } from '@/ai/flows/suggest-optimal-schedule';
import { quickAddTask as quickAddTaskFlow } from '@/ai/flows/quick-add-task-flow';
import type { GenerateProjectPlanInput, GenerateProjectPlanOutput, QuickAddTaskInput, QuickAddTaskOutput } from '@/ai/schemas';
import { format } from 'date-fns';

export async function getProjectPlanSuggestion(
  input: GenerateProjectPlanInput,
  apiKey: string
): Promise<{ success: boolean; data?: GenerateProjectPlanOutput; error?: string }> {
  if (!apiKey) {
      return { success: false, error: 'Google AI API Key is required.' };
  }
  try {
    const result = await generateProjectPlan(input, apiKey);
    return { success: true, data: result };
  } catch (error) {
    console.error('Error in getProjectPlanSuggestion action:', error);
    let errorMessage = 'An unknown error occurred.';
    if (error instanceof Error) {
        if (error.message.includes('API key not valid')) {
            errorMessage = 'Your Google AI API key is not valid. Please check it in the AI Settings and try again.';
        } else {
            errorMessage = error.message;
        }
    }
    return { success: false, error: `Failed to generate project plan: ${errorMessage}` };
  }
}

export async function getQuickAddTaskSuggestion(
  input: { naturalLanguageText: string },
  apiKey: string
): Promise<{ success: boolean; data?: QuickAddTaskOutput; error?: string }> {
  if (!apiKey) {
      return { success: false, error: 'Google AI API Key is required.' };
  }
  try {
    const payload: QuickAddTaskInput = {
        ...input,
        currentDate: format(new Date(), 'yyyy-MM-dd'),
    };
    const result = await quickAddTaskFlow(payload, apiKey);
    return { success: true, data: result };
  } catch (error) {
    console.error('Error in getQuickAddTaskSuggestion action:', error);
    let errorMessage = 'An unknown error occurred.';
    if (error instanceof Error) {
        if (error.message.includes('API key not valid')) {
            errorMessage = 'Your Google AI API key is not valid. Please check it in the AI Settings and try again.';
        } else {
            errorMessage = error.message;
        }
    }
    return { success: false, error: `Failed to create task: ${errorMessage}` };
  }
}
