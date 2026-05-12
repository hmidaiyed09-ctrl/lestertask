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
  apiKey: string,
  model?: string
): Promise<ParseScheduleOutput> {
  // Use provided model or default to gemini-2.5-flash
  const selectedModel = model || 'googleai/gemini-2.5-flash';
  
  const ai = genkit({
    plugins: [googleAI({ apiKey })],
    model: selectedModel,
  });

  const prompt = ai.definePrompt({
    name: 'parseSchedulePrompt',
    input: { schema: ParseScheduleInputSchema },
    output: { schema: ParseScheduleOutputSchema },
    prompt: `You are a schedule parsing expert. Convert the user's schedule description into structured time blocks.

User's Schedule: {{{scheduleDescription}}}

Activity types:
- 'work': Professional work, job activities
- 'break': Lunch, coffee breaks, rest periods
- 'project-work': Personal projects
- 'free': Free time, leisure
- 'other': School, classes, studying, sports, gaming, play, hobbies

Categorization rules:
- Work/job → 'work'
- School/study/class/education → 'other' (label: "School" or "Study")
- Play/gaming/sports → 'other' (label: "Play" or "Gaming")
- Lunch/break → 'break'
- Free time → 'free'

Provide descriptive labels for 'other' activities.

Return as JSON array with time blocks. Use 24-hour format (HH:mm). Include inferred free time blocks.
  `,
  });

  const { output } = await prompt(input);
  if (!output) {
      throw new Error("The AI model did not return a valid schedule. Please try again.");
  }
  
  // Sanitize any invalid 24:00 times to 23:59
  const sanitizedOutput = output.map(block => ({
    ...block,
    startTime: block.startTime === "24:00" ? "23:59" : block.startTime,
    endTime: block.endTime === "24:00" ? "23:59" : block.endTime
  }));
  
  return sanitizedOutput;
}
