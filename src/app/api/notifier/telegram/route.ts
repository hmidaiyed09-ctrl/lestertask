import { NextRequest, NextResponse } from 'next/server';
import { TelegramService } from '@/lib/telegram';

/**
 * API endpoint for sending Telegram notifications
 * 
 * POST /api/notifier/telegram
 * 
 * Request body:
 * {
 *   "type": "dailyBriefing" | "taskReminder" | "newTask",
 *   "message": string, // The message content
 *   "taskTitle": string, // For task reminder and new task notifications
 *   "taskDescription": string, // Optional for task reminder
 *   "dueTime": string, // Optional for task reminder
 *   "project": string, // Optional for new task
 *   "chatId": string // The Telegram chat ID to send the notification to
 * }
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { type, message, taskTitle, taskDescription, dueTime, project, chatId } = body;

    // Create a new TelegramService instance with the provided chat ID
    const telegramService = new TelegramService({
      botToken: '8319137417:AAFe0TNo5bLLxIm_9TTx79V12_F-TVBsznc',
      chatId: chatId || '',
    });

    if (!type) {
      return NextResponse.json(
        { error: 'Notification type is required' },
        { status: 400 }
      );
    }

    let result;

    switch (type) {
      case 'dailyBriefing':
        if (!message) {
          return NextResponse.json(
            { error: 'Message is required for daily briefing' },
            { status: 400 }
          );
        }
        result = await telegramService.sendDailyBriefing(message);
        break;

      case 'taskReminder':
        if (!taskTitle) {
          return NextResponse.json(
            { error: 'Task title is required for task reminder' },
            { status: 400 }
          );
        }
        result = await telegramService.sendTaskReminder(taskTitle, taskDescription, dueTime);
        break;

      case 'newTask':
        if (!taskTitle) {
          return NextResponse.json(
            { error: 'Task title is required for new task notification' },
            { status: 400 }
          );
        }
        result = await telegramService.sendNewTaskNotification(taskTitle, project);
        break;

      default:
        return NextResponse.json(
          { error: 'Invalid notification type' },
          { status: 400 }
        );
    }

    return NextResponse.json({ success: true, result });
  } catch (error) {
    console.error('Error sending Telegram notification:', error);
    return NextResponse.json(
      { error: 'Failed to send notification' },
      { status: 500 }
    );
  }
}
