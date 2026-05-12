import { config } from 'dotenv';
config();

import '@/ai/flows/suggest-optimal-schedule.ts';
import '@/ai/flows/parse-availability-flow.ts';
import '@/ai/flows/quick-add-task-flow.ts';
import '@/ai/flows/chatbot-flow.ts';
import '@/ai/flows/daily-briefing-flow.ts';
