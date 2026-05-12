/**
 * Telegram notification service for LesterTask
 */

interface TelegramConfig {
  botToken: string;
  chatId: string;
}

class TelegramService {
  private config: TelegramConfig;

  constructor(config: TelegramConfig) {
    this.config = config;
  }

  /**
   * Send a message to the configured Telegram chat
   * @param message The message to send
   * @param parseMode Optional parse mode (HTML or Markdown)
   * @returns Promise resolving to the API response
   */
  async sendMessage(message: string, parseMode?: 'HTML' | 'Markdown') {
    // Get the latest chat ID from localStorage
    let chatId = this.config.chatId;
    if (typeof window !== 'undefined') {
      chatId = localStorage.getItem('telegramChatId') || chatId;
    }

    if (!chatId) {
      throw new Error('Telegram Chat ID is not configured');
    }

    const url = `https://api.telegram.org/bot${this.config.botToken}/sendMessage`;

    const payload: any = {
      chat_id: chatId,
      text: message,
    };

    if (parseMode) {
      payload.parse_mode = parseMode;
    }

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(`Telegram API error: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error sending Telegram message:', error);
      throw error;
    }
  }

  /**
   * Send a daily briefing notification
   * @param briefing The daily briefing content
   */
  async sendDailyBriefing(briefing: string) {
    // Format with HTML for better readability
    const formattedMessage = `<b>📅 Daily Briefing</b>

${briefing}`;
    return this.sendMessage(formattedMessage, 'HTML');
  }

  /**
   * Send a task reminder notification
   * @param taskTitle The title of the task
   * @param taskDescription Optional description of the task
   * @param dueTime Optional due time for the task
   */
  async sendTaskReminder(taskTitle: string, taskDescription?: string, dueTime?: string) {
    let message = `<b>⏰ Task Reminder</b>

<b>${taskTitle}</b>`;

    if (taskDescription) {
      message += `

${taskDescription}`;
    }

    if (dueTime) {
      message += `

<i>Due: ${dueTime}</i>`;
    }

    return this.sendMessage(message, 'HTML');
  }

  /**
   * Send a notification about a new task
   * @param taskTitle The title of the new task
   * @param project Optional project name
   */
  async sendNewTaskNotification(taskTitle: string, project?: string) {
    let message = `<b>✅ New Task Added</b>

<b>${taskTitle}</b>`;

    if (project) {
      message += `

<i>Project: ${project}</i>`;
    }

    return this.sendMessage(message, 'HTML');
  }
}

// Create a singleton instance with the provided bot token
// Note: Chat ID will be retrieved from localStorage
export const telegramService = new TelegramService({
  botToken: '8319137417:AAFe0TNo5bLLxIm_9TTx79V12_F-TVBsznc',
  chatId: '', // Will be set dynamically from localStorage
});

// Function to get the chat ID from localStorage
export const getTelegramChatId = (): string => {
  if (typeof window !== 'undefined') {
    return localStorage.getItem('telegramChatId') || '';
  }
  return '';
};

// Function to update the chat ID in the service
export const updateTelegramChatId = () => {
  const chatId = getTelegramChatId();
  (telegramService as any).config.chatId = chatId;
};

export default TelegramService;
