
'use server';

import { chat as chatbotFlow } from '@/ai/flows/chatbot-flow';
import { parseCreateProjectTask as parseCreateProjectTaskFlow } from '@/ai/flows/create-project-task-flow';
import type { ChatbotInput, ChatbotOutput, CreateProjectTaskInput, CreateProjectTaskOutput } from '@/ai/schemas';

export async function getChatbotResponse(
  input: ChatbotInput,
  apiKey: string,
  model?: string
): Promise<{ success: boolean; data?: ChatbotOutput; error?: string }> {
  if (!apiKey) {
    return { success: false, error: 'Google AI API Key is required.' };
  }
  try {
    const selectedModel = model || 'googleai/gemini-2.5-flash';
    const result = await chatbotFlow(input, apiKey, selectedModel);
    return { success: true, data: result };
  } catch (error) {
    console.error('Error in getChatbotResponse action:', error);
    let errorMessage = 'An unknown error occurred.';
    if (error instanceof Error) {
      if (error.message.includes('API key not valid')) {
        errorMessage = 'Your Google AI API key is not valid. Please check it in the AI Settings and try again.';
      } else {
        errorMessage = error.message;
      }
    }
    return { success: false, error: `Failed to get response: ${errorMessage}` };
  }
}

export async function parseCreateProjectTask(
  input: CreateProjectTaskInput,
  apiKey: string,
  model?: string
): Promise<{ success: boolean; data?: CreateProjectTaskOutput; error?: string }> {
  if (!apiKey) {
    return { success: false, error: 'Google AI API Key is required.' };
  }
  try {
    const selectedModel = model || 'googleai/gemini-2.5-flash';
    const result = await parseCreateProjectTaskFlow(input, apiKey, selectedModel);
    return { success: true, data: result };
  } catch (error) {
    console.error('Error in parseCreateProjectTask action:', error);
    let errorMessage = 'An unknown error occurred.';
    if (error instanceof Error) {
      if (error.message.includes('API key not valid')) {
        errorMessage = 'Your Google AI API key is not valid. Please check it in the AI Settings and try again.';
      } else {
        errorMessage = error.message;
      }
    }
    return { success: false, error: `Failed to parse project/task creation: ${errorMessage}` };
  }
}
