'use server';

/**
 * @fileOverview This file defines a Genkit flow for parsing user messages
 * to determine if they want to create projects or tasks.
 */

import { genkit } from 'genkit';
import { googleAI } from '@genkit-ai/googleai';
import {
  CreateProjectTaskInputSchema,
  type CreateProjectTaskInput,
  CreateProjectTaskOutputSchema,
  type CreateProjectTaskOutput,
} from '@/ai/schemas';

export async function parseCreateProjectTask(
  input: CreateProjectTaskInput,
  apiKey: string,
  model?: string
): Promise<CreateProjectTaskOutput> {
  // Use provided model or default to gemini-2.5-flash
  const selectedModel = model || 'googleai/gemini-2.5-flash';
  
  const ai = genkit({
    plugins: [googleAI({ apiKey })],
    model: selectedModel,
  });

  const prompt = ai.definePrompt({
    name: 'parseCreateProjectTaskPrompt',
    input: { schema: CreateProjectTaskInputSchema },
    output: { schema: CreateProjectTaskOutputSchema },
    prompt: `You are an AI assistant that helps users create projects and tasks. Your job is to analyze user messages and determine if they want to create a project, task(s), or both.

Analyze the following user message:
- User Message: {{{userMessage}}}

{{#if availabilityDescription}}
User's Availability: {{{availabilityDescription}}}
{{/if}}

Based on the message, determine what the user wants to create and extract the relevant information:

**Project Creation Keywords:** "create project", "new project", "start project", "project for", "build", "develop", "work on", "learn"
**Task Creation Keywords:** "create task", "add task", "need to do", "remind me", "schedule", "do this", "task for"

**CRITICAL RULE: When creating ANY project, you MUST ALWAYS set action to 'create_both' and generate 4-6 related tasks.**

**Guidelines:**
1. If user mentions wanting to create or work on something substantial that would take multiple steps or days, suggest creating a project.
2. **MANDATORY:** When creating a project, ALWAYS create 4-6 tasks that break it down into actionable steps.
3. **ALWAYS use action: 'create_both'** when creating a project - never use 'create_project' alone.
4. For projects, set a reasonable deadline based on the project scope (default 2-4 weeks from today).
5. For tasks, use the user's availability to suggest appropriate times.
6. **ALL tasks must be linked to the project** - DO NOT set projectId in task objects (it will be auto-linked).
7. **NEVER include projectId field in task objects** - leave this field empty/undefined.
8. For temporary tasks, spread them over the project timeline.
9. For permanent tasks, suggest appropriate recurring days.
10. **Provide detailed explanation and helpful advice** about the project and tasks created.

**Example for "Learn React":**
- Project: "Learn React Development" (1 month deadline)
- Tasks: 
  1. "Study React fundamentals and JSX" (temporary, this week)
  2. "Build your first React component" (temporary, week 2) 
  3. "Learn React hooks and state management" (temporary, week 3)
  4. "Create a complete React project" (temporary, week 4)
  5. "Daily React practice" (permanent, Monday-Friday)

**Time Guidelines:**
- Work/study tasks: 09:00-17:00
- Personal tasks: 18:00-21:00
- Exercise/sport: 06:00-08:00 or 18:00-20:00
- Default duration: 1-2 hours

Current date for reference: ${new Date().toISOString().split('T')[0]}

**MANDATORY REQUIREMENTS:**
- If creating a project, action MUST be 'create_both' (never 'create_project')
- If action is 'create_both', tasks array MUST contain 4-6 tasks
- Each task must have a clear, actionable title
- Spread temporary tasks across the project timeline
- Include at least one permanent/recurring task if appropriate

**Task Generation Rules:**
- Start with foundational/learning tasks
- Progress to practical/building tasks  
- End with advanced/completion tasks
- Mix of temporary (specific dates) and permanent (recurring) tasks
- Use realistic time estimates (30 min - 2 hours per task)

Return a JSON object with:
- action: 'create_project', 'create_task', 'create_both', or 'none'
- project: project details if applicable
- tasks: array of task details if applicable  
- response: a comprehensive, encouraging response that includes:
  * Confirmation of what was created
  * **Detailed explanation** of the project goals and approach
  * **Specific learning advice and tips** 
  * **Recommended resources or next steps**
  * **Motivational encouragement** using Islamic phrases when appropriate
  * Timeline expectations and milestones

**Example response format:**
"✅ **Project Created Successfully!** *Alhamdulillah*

**🚀 Learn React Development Project**

I've created a comprehensive React learning project for you with 5 structured tasks to guide your journey, *Insha'Allah*.

**📋 What You'll Learn:**
- React fundamentals and component-based architecture
- State management and hooks
- Building interactive user interfaces

**💡 Learning Tips:**
1. **Start with the basics** - Don't rush into complex topics
2. **Practice daily** - Even 30 minutes makes a difference
3. **Build projects** - Apply what you learn immediately

*May Allah bless your learning journey! 🤲*"`,
  });

  const { output } = await prompt(input);
  if (!output) {
    throw new Error("The AI model did not return a valid response. Please try again.");
  }

  return output;
}
