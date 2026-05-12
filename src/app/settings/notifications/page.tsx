import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { toast } from '@/hooks/use-toast';
import { TelegramIcon } from 'lucide-react';

export default function NotificationsSettingsPage() {
  const [telegramChatId, setTelegramChatId] = useState('');
  const [telegramNotificationsEnabled, setTelegramNotificationsEnabled] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isTesting, setIsTesting] = useState(false);

  useEffect(() => {
    // Load settings from localStorage
    const savedChatId = localStorage.getItem('telegramChatId') || '';
    const savedEnabled = localStorage.getItem('telegramNotificationsEnabled') === 'true';

    setTelegramChatId(savedChatId);
    setTelegramNotificationsEnabled(savedEnabled);
  }, []);

  const saveSettings = async () => {
    setIsSaving(true);

    try {
      // Save to localStorage
      localStorage.setItem('telegramChatId', telegramChatId);
      localStorage.setItem('telegramNotificationsEnabled', telegramNotificationsEnabled.toString());

      toast({
        title: "Settings saved",
        description: "Your notification settings have been saved successfully.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save settings. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const testTelegramNotification = async () => {
    if (!telegramChatId) {
      toast({
        title: "Error",
        description: "Please enter your Telegram Chat ID first.",
        variant: "destructive",
      });
      return;
    }

    setIsTesting(true);

    try {
      const response = await fetch('/api/notifier/telegram', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          type: 'dailyBriefing',
          message: 'This is a test notification from LesterTask! 🎉',
          chatId: telegramChatId,
        }),
      });

      if (response.ok) {
        toast({
          title: "Success",
          description: "Test notification sent successfully!",
        });
      } else {
        throw new Error('Failed to send test notification');
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to send test notification. Please check your Chat ID and try again.",
        variant: "destructive",
      });
    } finally {
      setIsTesting(false);
    }
  };

  return (
    <div className="container mx-auto py-10">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">Notification Settings</h1>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TelegramIcon className="h-5 w-5" />
              Telegram Notifications
            </CardTitle>
            <CardDescription>
              Configure your Telegram bot to receive notifications from LesterTask
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="telegram-enabled">Enable Telegram Notifications</Label>
                <p className="text-sm text-muted-foreground">
                  Receive daily briefings and task reminders via Telegram
                </p>
              </div>
              <Switch
                id="telegram-enabled"
                checked={telegramNotificationsEnabled}
                onCheckedChange={setTelegramNotificationsEnabled}
              />
            </div>

            {telegramNotificationsEnabled && (
              <div className="space-y-2">
                <Label htmlFor="telegram-chat-id">Telegram Chat ID</Label>
                <Input
                  id="telegram-chat-id"
                  placeholder="Enter your Telegram Chat ID"
                  value={telegramChatId}
                  onChange={(e) => setTelegramChatId(e.target.value)}
                />
                <p className="text-sm text-muted-foreground">
                  To get your Chat ID, send a message to your bot and then visit: 
                  <a href="https://api.telegram.org/bot8319137417:AAFe0TNo5bLLxIm_9TTx79V12_F-TVBsznc/getUpdates" 
                     target="_blank" 
                     rel="noopener noreferrer"
                     className="text-blue-500 hover:underline ml-1">
                    Get Chat ID
                  </a>
                </p>
              </div>
            )}

            <div className="flex gap-2 pt-2">
              <Button onClick={saveSettings} disabled={isSaving}>
                {isSaving ? 'Saving...' : 'Save Settings'}
              </Button>

              {telegramNotificationsEnabled && (
                <Button 
                  variant="outline" 
                  onClick={testTelegramNotification}
                  disabled={isTesting || !telegramChatId}
                >
                  {isTesting ? 'Sending...' : 'Send Test Notification'}
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>How to Set Up Telegram Notifications</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <ol className="list-decimal list-inside space-y-2 text-sm">
              <li>Start a chat with your bot by searching for its username or clicking this link: 
                <a href="https://t.me/lestertask_bot" target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline ml-1">
                  @lestertask_bot
                </a>
              </li>
              <li>Send any message to the bot (e.g., "Hello")</li>
              <li>Click the "Get Chat ID" link above to find your Chat ID</li>
              <li>Copy your Chat ID (a number) and paste it in the field above</li>
              <li>Click "Send Test Notification" to verify everything is working</li>
            </ol>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
