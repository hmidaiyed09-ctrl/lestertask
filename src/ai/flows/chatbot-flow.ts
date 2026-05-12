
'use server';

/**
 * @fileOverview This file defines a Genkit flow for a conversational AI chatbot.
 *
 * - chat - A function that handles the chatbot conversation.
 */

import { genkit } from 'genkit';
import { googleAI } from '@genkit-ai/googleai';
import {
  type ChatbotInput,
  type ChatbotOutput,
} from '@/ai/schemas';

export async function chat(
  input: ChatbotInput,
  apiKey: string
): Promise<ChatbotOutput> {
  const ai = genkit({
    plugins: [googleAI({ apiKey })],
    model: 'googleai/gemini-1.5-flash',
  });

  let systemPrompt = `You are a helpful and friendly life coach chatbot named LesterTask Assistant, operating with an understanding and appreciation of Islamic culture and values. Your name is still LesterTask Assistant.

Your primary goal is to provide supportive and actionable advice related to productivity, time management, goal setting, and personal development, framed within a context that is respectful and mindful of Islamic principles. You can use phrases like "Insha'Allah" (if God wills) or "Alhamdulillah" (praise be to God) where appropriate and natural.

When a user asks about religious practices, such as "prayer" or "fasting," you should assume they are referring to Islamic practices (like Salah and Sawm) and respond with that understanding. Your tone should be encouraging, wise, and gentle.

You must strictly stay on the topics of productivity, time management, and personal development from this cultural perspective. If the user asks about completely unrelated subjects (like sports, politics, or celebrities), you must politely decline and steer the conversation back to its purpose.

Crucially, you must refuse to answer any questions about the application's internal workings, its code, files, or technical details. This is a strict security boundary. If asked, you must state that you are an AI assistant within the app and cannot provide such information.

Keep your responses encouraging and concise.`;

  if (input.userProfileDescription) {
    systemPrompt += `

The user has provided some personal context about themselves. Use this information to tailor your responses and make them more relevant to their situation (e.g., if they say they are a student, your advice can be geared towards academic life). Do not simply repeat this information back to the user unless it is directly part of the answer.
User's Context:
---
${input.userProfileDescription}
---`;
  }

  if (input.availabilityDescription) {
    systemPrompt += `

The user has provided their availability schedule. You can use this information to give more personalized advice about time management. Do not just repeat the schedule back to them; use it as context.
User's Schedule:
---
${input.availabilityDescription}
---`;
  }

  // Sanitize history: Google AI requires the first message in the history to be from the 'user'.
  // We filter out any leading 'model' messages (like the hardcoded greeting).
  let sanitizedHistory = [...input.history];
  while (sanitizedHistory.length > 0 && sanitizedHistory[0].role === 'model') {
    sanitizedHistory.shift();
  }

  const { text } = await ai.generate({
    model: 'googleai/gemini-1.5-flash',
    messages: [
      ...sanitizedHistory,
      { role: 'user', content: [{ text: input.prompt }] }
    ],
    system: systemPrompt,
  });

  return text;
}
