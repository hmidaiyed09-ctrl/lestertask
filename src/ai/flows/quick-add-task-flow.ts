'use server';

/**
 * @fileOverview This file defines a Genkit flow for parsing a natural language
 * string into a structured task object.
 */

import { genkit } from 'genkit';
import { googleAI } from '@genkit-ai/googleai';
import {
  QuickAddTaskInputSchema,
  type QuickAddTaskInput,
  QuickAddTaskOutputSchema,
  type QuickAddTaskOutput,
} from '@/ai/schemas';

export async function quickAddTask(
  input: QuickAddTaskInput,
  apiKey: string
): Promise<QuickAddTaskOutput> {
  const ai = genkit({
    plugins: [googleAI({ apiKey })],
    model: 'googleai/gemini-1.5-flash',
  });

  const prompt = ai.definePrompt({
    name: 'quickAddTaskPrompt',
    input: { schema: QuickAddTaskInputSchema },
    output: { schema: QuickAddTaskOutputSchema },
    prompt: `You are an expert at parsing natural language into structured task data.
    Analyze the user's request, which may contain one or more tasks. For each task you identify, extract the necessary information.

    User's request: "{{naturalLanguageText}}"

    Today's date is {{currentDate}}. Use this to correctly interpret relative dates like "tomorrow", "next Friday", etc.

    For each identified task, determine the following:
    - Title: Extract the main action or goal of the task.
    - Description: Infer a short description if possible. If not, use the title.
    - Priority: Determine the priority. If not specified, default to 'medium'. Keywords like 'urgent' or 'important' imply 'high' priority.
    - Start Time: Extract the start time. If not specified, use a reasonable default like 09:00. **All times must be in 24-hour HH:mm format.**
    - End Time: Extract the end time. If no end time or duration is specified, set the end time to one hour after the start time. **All times must be in 24-hour HH:mm format.**
    - Date: Determine the exact date for the task in yyyy-MM-dd format. If no date is specified, assume it's for today ({{currentDate}}).

    Return the result as a JSON array of task objects, even if only one task is found. If no tasks are found, return an empty array.
  `,
  });

  const { output } = await prompt(input);
  if (!output) {
    throw new Error("The AI model did not return a valid task array. Please try again.");
  }
  return output;
}
