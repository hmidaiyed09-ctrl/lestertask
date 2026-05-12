'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Sun, Moon, Bot, Save, Clock } from 'lucide-react';
import { saveToLocalStorage, loadFromLocalStorage, STORAGE_KEYS } from '@/lib/localStorage';
import { useTheme } from 'next-themes';

export type GeminiModel = 'googleai/gemini-2.5-pro' | 'googleai/gemini-2.5-flash';

interface Settings {
  geminiModel: GeminiModel;
  theme: 'light' | 'dark' | 'system';
  timezone: string;
}

const DEFAULT_SETTINGS: Settings = {
  geminiModel: 'googleai/gemini-2.5-flash',
  theme: 'system',
  timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
};

const MODEL_OPTIONS = [
  {
    value: 'googleai/gemini-2.5-pro' as GeminiModel,
    label: 'Gemini 2.5 Pro',
    description: 'Most capable model for complex tasks',
  },
  {
    value: 'googleai/gemini-2.5-flash' as GeminiModel,
    label: 'Gemini 2.5 Flash',
    description: 'Fast and efficient for most tasks',
  },
];

const THEME_OPTIONS = [
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
  { value: 'system', label: 'System', icon: Bot },
];

// Common timezones with a focus on Tunisia
const TIMEZONE_OPTIONS = [
  { value: 'Africa/Tunis', label: 'Tunisia (GMT+1)' },
  { value: 'America/New_York', label: 'New York (GMT-5)' },
  { value: 'America/Los_Angeles', label: 'Los Angeles (GMT-8)' },
  { value: 'Europe/London', label: 'London (GMT+0)' },
  { value: 'Europe/Paris', label: 'Paris (GMT+1)' },
  { value: 'Asia/Tokyo', label: 'Tokyo (GMT+9)' },
  { value: 'Australia/Sydney', label: 'Sydney (GMT+11)' },
];

export default function SettingsPage() {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [hasChanges, setHasChanges] = useState(false);
  const { theme, setTheme } = useTheme();

  useEffect(() => {
    const savedSettings = loadFromLocalStorage<Settings>(
      STORAGE_KEYS.AI_SETTINGS,
      DEFAULT_SETTINGS
    );
    const savedTimezone = localStorage.getItem('userTimezone');
    setSettings({
      ...savedSettings,
      theme: theme as 'light' | 'dark' | 'system',
      timezone: savedTimezone || savedSettings.timezone || DEFAULT_SETTINGS.timezone
    });
  }, [theme]);

  const handleModelChange = (value: GeminiModel) => {
    setSettings(prev => ({ ...prev, geminiModel: value }));
    setHasChanges(true);
  };

  const handleThemeChange = (value: 'light' | 'dark' | 'system') => {
    setSettings(prev => ({ ...prev, theme: value }));
    setTheme(value);
    setHasChanges(true);
  };

  const handleTimezoneChange = (value: string) => {
    setSettings(prev => ({ ...prev, timezone: value }));
    setHasChanges(true);
  };

  const saveSettings = () => {
    saveToLocalStorage(STORAGE_KEYS.AI_SETTINGS, {
      geminiModel: settings.geminiModel,
      timezone: settings.timezone
    });
    localStorage.setItem('userTimezone', settings.timezone);
    setHasChanges(false);
  };

  const selectedModel = MODEL_OPTIONS.find(option => option.value === settings.geminiModel);

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="max-w-2xl mx-auto space-y-8">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold">Settings</h1>
          <p className="text-muted-foreground">
            Manage your application preferences
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bot className="h-5 w-5" />
              AI Settings
            </CardTitle>
            <CardDescription>
              Configure your AI model preferences
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="gemini-model">Gemini Model</Label>
              <Select
                value={settings.geminiModel}
                onValueChange={handleModelChange}
              >
                <SelectTrigger id="gemini-model">
                  <SelectValue placeholder="Select a Gemini model" />
                </SelectTrigger>
                <SelectContent>
                  {MODEL_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      <div className="flex flex-col">
                        <span className="font-medium">{option.label}</span>
                        <span className="text-sm text-muted-foreground">
                          {option.description}
                        </span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Timezone Settings
            </CardTitle>
            <CardDescription>
              Set your timezone for accurate time-based AI suggestions
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="timezone">Timezone</Label>
              <Select
                value={settings.timezone}
                onValueChange={handleTimezoneChange}
              >
                <SelectTrigger id="timezone">
                  <SelectValue placeholder="Select a timezone" />
                </SelectTrigger>
                <SelectContent>
                  {TIMEZONE_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-sm text-muted-foreground">
                Current timezone: {settings.timezone}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sun className="h-5 w-5" />
              Theme Settings
            </CardTitle>
            <CardDescription>
              Choose your preferred theme
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="theme">Theme</Label>
              <Select
                value={settings.theme}
                onValueChange={handleThemeChange}
              >
                <SelectTrigger id="theme">
                  <SelectValue placeholder="Select a theme" />
                </SelectTrigger>
                <SelectContent>
                  {THEME_OPTIONS.map((option) => {
                    const Icon = option.icon;
                    return (
                      <SelectItem key={option.value} value={option.value}>
                        <div className="flex items-center gap-2">
                          <Icon className="h-4 w-4" />
                          <span>{option.label}</span>
                        </div>
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {hasChanges && (
          <div className="flex justify-end">
            <Button onClick={saveSettings} className="flex items-center gap-2">
              <Save className="h-4 w-4" />
              Save Settings
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}