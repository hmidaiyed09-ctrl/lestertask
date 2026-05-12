
'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating a project plan
 * based on a user's project idea.
 *
 * - generateProjectPlan - A function that generates a project plan.
 */

import { genkit } from 'genkit';
import { googleAI } from '@genkit-ai/googleai';
import {
  GenerateProjectPlanInputSchema,
  type GenerateProjectPlanInput,
  GenerateProjectPlanOutputSchema,
  type GenerateProjectPlanOutput,
} from '@/ai/schemas';


export async function generateProjectPlan(
  input: GenerateProjectPlanInput,
  apiKey: string,
  model?: string
): Promise<GenerateProjectPlanOutput> {
  // Use provided model or default to gemini-2.5-flash
  const selectedModel = model || 'googleai/gemini-2.5-flash';
  
  const ai = genkit({
    plugins: [googleAI({ apiKey })],
    model: selectedModel,
  });

  const prompt = ai.definePrompt({
    name: 'generateProjectPlanPrompt',
    input: { schema: GenerateProjectPlanInputSchema },
    output: { schema: GenerateProjectPlanOutputSchema },
    prompt: `You are an expert project manager. A user wants to start a new project
    and needs your help to structure it. Your task is to analyze the project,
    determine its type, estimate its duration, break it down into logical
    subprojects, and provide an AI-driven summary.

    Analyze the following project details:
    - Project Name: {{projectName}}
    - Project Description: {{projectDescription}}

    {{#if availabilityDescription}}
    The user's availability is a key factor. Please analyze the following description to understand their free time and constraints:
    - User's Schedule: {{{availabilityDescription}}}
    When estimating the duration, take this schedule into account. A user with a busier schedule or fewer available hours will need a longer project timeline.
    {{/if}}

    Based on all this information, create a comprehensive project plan. Your plan must include:
    1.  A 'projectType' determined from the following list: ['Academic', 'Personal development', 'Work', 'Sport', 'Other'].
    2.  An 'estimatedDurationInDays', which is your realistic estimate of the total number of days required to complete the project, taking into account the user's availability if provided.
    3.  An 'aiSummary' of your proposed plan. This should be a concise, encouraging paragraph explaining your strategy.
    4.  A list of logical 'subProjects', each with a 'title'.
    5.  For each sub-project, provide a list of relevant 'tasks'. Each task must be an object containing a 'title', a 'startTime', and an 'endTime' in **24-hour "HH:mm" format**, and a 'priority' ('high', 'medium', 'low'). The start and end times for each task must fall within the user's specified availability.

    Return the entire plan in the specified JSON format.
  `,
  });

  const { output } = await prompt(input);
  if (!output) {
      throw new Error("The AI model did not return a valid project plan. Please try again.");
  }
  return output;
}
