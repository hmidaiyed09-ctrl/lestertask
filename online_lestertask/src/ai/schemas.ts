import { z } from 'zod';
import { projectTypes, dayOfWeekOptions } from '@/lib/types';

export const GenerateProjectPlanInputSchema = z.object({
  projectName: z.string().describe('The name of the project.'),
  projectDescription: z.string().describe('A detailed description of the project goals.'),
  availabilityDescription: z.string().optional().describe("A natural language description of the user's weekly availability."),
});
export type GenerateProjectPlanInput = z.infer<typeof GenerateProjectPlanInputSchema>;


export const GenerateProjectPlanOutputSchema = z.object({
  aiSummary: z.string().describe('A concise, AI-generated summary of the proposed project plan and strategy.'),
  subProjects: z.array(z.object({
    title: z.string().describe('The title of the sub-project.'),
    tasks: z.array(
      z.object({
        title: z.string().describe('A concise title for the task.'),
        startTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'The start time for the task in 24-hour HH:mm format.').describe('The suggested start time for the task.'),
        endTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'The end time for the task in 24-hour HH:mm format.').describe('The suggested end time for the task.'),
        priority: z.enum(['high', 'medium', 'low']).describe('The priority of the task.'),
      })
    ).describe('A list of tasks for this sub-project, including their suggested start and end times.'),
  })).describe('A list of suggested sub-projects to structure the main project.'),
  projectType: z.enum(projectTypes).describe('The category of the project, determined by the AI.'),
  estimatedDurationInDays: z.number().describe('The estimated total number of days required to complete the project.'),
});
export type GenerateProjectPlanOutput = z.infer<typeof GenerateProjectPlanOutputSchema>;


// Schemas for availability parsing
export const TimeBlockSchema = z.object({
  day: z.enum(dayOfWeekOptions).describe('The day of the week.'),
  startTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'The start time in 24-hour HH:mm format.'),
  endTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'The end time in 24-hour HH:mm format.'),
  type: z.enum(['work', 'break', 'free', 'project-work', 'other']).describe("The type of activity for this time block (e.g., 'work', 'break', 'project-work')."),
  label: z.string().optional().describe('A short label for the block, e.g., "Lunch Break".'),
});
export type TimeBlock = z.infer<typeof TimeBlockSchema>;

export const ParseScheduleOutputSchema = z.array(TimeBlockSchema);
export type ParseScheduleOutput = z.infer<typeof ParseScheduleOutputSchema>;

export const ParseScheduleInputSchema = z.object({
    scheduleDescription: z.string().describe("A natural language description of a user's weekly schedule."),
});
export type ParseScheduleInput = z.infer<typeof ParseScheduleInputSchema>;


// Schemas for Quick Add Task
export const QuickAddTaskInputSchema = z.object({
  naturalLanguageText: z.string().describe('The user input for one or more new tasks.'),
  currentDate: z.string().describe("The current date in yyyy-MM-dd format to help resolve relative dates like 'tomorrow'."),
  timezone: z.string().optional().describe('The user timezone in IANA format to help resolve relative dates like "today" or "tomorrow".'),
});
export type QuickAddTaskInput = z.infer<typeof QuickAddTaskInputSchema>;

const QuickAddTaskItemSchema = z.object({
  title: z.string().describe('The title of the task.'),
  description: z.string().describe('A brief description of the task, inferred from the input.'),
  priority: z.enum(['high', 'medium', 'low']).describe('The priority of the task.'),
  startTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'The start time for the task in 24-hour HH:mm format.').describe('The start time for the task.'),
  endTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'The end time for the task in 24-hour HH:mm format.').describe('The end time for the task. If not specified, it should be one hour after the start time.'),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'The date for the task in yyyy-MM-dd format.').describe("The specific date for the task."),
});

export const QuickAddTaskOutputSchema = z.array(QuickAddTaskItemSchema).describe('An array of task objects parsed from the user input.');
export type QuickAddTaskOutput = z.infer<typeof QuickAddTaskOutputSchema>;


// Schemas for Chatbot
export const MessagePartSchema = z.object({
  text: z.string(),
});

export const MessageSchema = z.object({
  role: z.enum(['user', 'model']),
  content: z.array(MessagePartSchema),
});
export type Message = z.infer<typeof MessageSchema>;

export const ChatbotInputSchema = z.object({
  prompt: z.string().describe('The user\'s latest message to the chatbot.'),
  history: z.array(MessageSchema).describe('The history of the conversation so far.'),
  availabilityDescription: z.string().optional().describe("A natural language description of the user's weekly availability, if provided."),
  userProfileDescription: z.string().optional().describe("A user-provided description of themselves, their goals, or any context they want the AI to remember."),
});
export type ChatbotInput = z.infer<typeof ChatbotInputSchema>;

export const ChatbotOutputSchema = z.string().describe('The chatbot\'s response to the user.');
export type ChatbotOutput = z.infer<typeof ChatbotOutputSchema>;


// Schemas for Project/Task Creation
export const CreateProjectTaskInputSchema = z.object({
  userMessage: z.string().describe('The user\'s message requesting project or task creation.'),
  availabilityDescription: z.string().optional().describe("A natural language description of the user's weekly availability, if provided."),
});
export type CreateProjectTaskInput = z.infer<typeof CreateProjectTaskInputSchema>;

export const ProjectCreationSchema = z.object({
  name: z.string().describe('The project name.'),
  description: z.string().describe('The project description.'),
  type: z.enum(projectTypes).describe('The project type/category.'),
  deadline: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date in yyyy-MM-dd format.').describe('The project deadline.'),
});

export const TaskCreationSchema = z.object({
  title: z.string().describe('The task title.'),
  description: z.string().describe('The task description.'),
  priority: z.enum(['high', 'medium', 'low']).describe('The task priority.'),
  startTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Start time in HH:mm format.').describe('The start time for the task.'),
  endTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'End time in HH:mm format.').describe('The end time for the task.'),
  type: z.enum(['permanent', 'temporary']).describe('Whether the task is permanent (recurring) or temporary (one-time).'),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date in yyyy-MM-dd format.').optional().describe('For temporary tasks, the specific date.'),
  dayOfWeek: z.array(z.enum(dayOfWeekOptions)).optional().describe('For permanent tasks, the days of the week.'),
  projectId: z.string().optional().describe('The ID of the project this task belongs to. LEAVE EMPTY when creating tasks as part of a project - they will be auto-linked.'),
});

export const CreateProjectTaskOutputSchema = z.object({
  action: z.enum(['create_project', 'create_task', 'create_both', 'none']).describe('What action should be taken. Use create_both when creating a project (which should always include tasks).'),
  project: ProjectCreationSchema.optional().describe('Project details if creating a project.'),
  tasks: z.array(TaskCreationSchema).optional().describe('Task details if creating tasks. MUST be provided when action is create_both.'),
  response: z.string().describe('A friendly response to the user about what was understood and will be created.'),
});
export type CreateProjectTaskOutput = z.infer<typeof CreateProjectTaskOutputSchema>;


// Schemas for Daily Briefing
export const DailyBriefingInputSchema = z.object({
  tasks: z.string().describe("A summary of today's tasks, including titles and priorities."),
});
export type DailyBriefingInput = z.infer<typeof DailyBriefingInputSchema>;

export const DailyBriefingOutputSchema = z.object({
  briefing: z.string().describe("A brief, encouraging message for the user summarizing their day."),
});
export type DailyBriefingOutput = z.infer<typeof DailyBriefingOutputSchema>;
