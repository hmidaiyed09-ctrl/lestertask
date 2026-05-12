'use server';
/**
 * @fileOverview This file defines a Genkit flow for parsing a natural language
 * schedule description into a structured format.
 *
 * - parseSchedule - A function that parses the user's availability.
 */

import { genkit } from 'genkit';
import { googleAI } from '@genkit-ai/googleai';
import {
  ParseScheduleInputSchema,
  type ParseScheduleInput,
  ParseScheduleOutputSchema,
  type ParseScheduleOutput,
} from '@/ai/schemas';


export async function parseSchedule(
  input: ParseScheduleInput,
  apiKey: string
): Promise<ParseScheduleOutput> {
  const ai = genkit({
    plugins: [googleAI({ apiKey })],
    model: 'googleai/gemini-1.5-flash',
  });

  const prompt = ai.definePrompt({
    name: 'parseSchedulePrompt',
    input: { schema: ParseScheduleInputSchema },
    output: { schema: ParseScheduleOutputSchema },
    prompt: `You are a schedule parsing expert. Your task is to analyze a user's natural language description of their weekly schedule and convert it into a structured list of time blocks.

Analyze the following schedule description:
- User's Schedule: {{{scheduleDescription}}}

Based on this description, identify all recurring time blocks throughout the week. For each block, determine the day, start time, end time, and the type of activity.

The possible activity types are:
- 'work': For primary job or school-related activities.
- 'break': For lunches, short breaks, etc.
- 'project-work': For time dedicated to personal projects (the focus of this app).
- 'free': For general free time.
- 'other': For any other recurring scheduled activity.

Return the entire schedule as a JSON array of time block objects. Ensure that each time block has a start time that is before its end time. Infer 'free' time blocks where possible based on the provided schedule. For example, if someone works 9-5, the time outside of that is 'free'. Be comprehensive.
  `,
  });

  const { output } = await prompt(input);
  if (!output) {
    throw new Error("The AI model did not return a valid schedule. Please try again.");
  }
  return output;
}
