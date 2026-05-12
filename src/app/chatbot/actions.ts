
'use server';

import { chat as chatbotFlow } from '@/ai/flows/chatbot-flow';
import type { ChatbotInput, ChatbotOutput } from '@/ai/schemas';

export async function getChatbotResponse(
  input: ChatbotInput,
  apiKey: string
): Promise<{ success: boolean; data?: ChatbotOutput; error?: string }> {
  if (!apiKey) {
    return { success: false, error: 'Google AI API Key is required.' };
  }
  try {
    const result = await chatbotFlow(input, apiKey);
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
