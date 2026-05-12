'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Save, Bot } from 'lucide-react';
import { saveToLocalStorage, loadFromLocalStorage, STORAGE_KEYS } from '@/lib/localStorage';

export type GeminiModel = 'googleai/gemini-2.5-pro' | 'googleai/gemini-2.5-flash';

interface AISettings {
  geminiModel: GeminiModel;
}

const DEFAULT_AI_SETTINGS: AISettings = {
  geminiModel: 'googleai/gemini-2.5-flash',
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

export function AiSettings() {
  const [settings, setSettings] = useState<AISettings>(DEFAULT_AI_SETTINGS);
  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    const savedSettings = loadFromLocalStorage<AISettings>(
      STORAGE_KEYS.AI_SETTINGS,
      DEFAULT_AI_SETTINGS
    );
    setSettings(savedSettings);
  }, []);

  const handleModelChange = (value: GeminiModel) => {
    setSettings(prev => ({ ...prev, geminiModel: value }));
    setHasChanges(true);
  };

  const saveSettings = () => {
    saveToLocalStorage(STORAGE_KEYS.AI_SETTINGS, settings);
    setHasChanges(false);
    // Force a page reload to apply the new model setting
    window.location.reload();
  };

  const selectedModel = MODEL_OPTIONS.find(option => option.value === settings.geminiModel);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bot className="h-5 w-5" />
          AI Settings
        </CardTitle>
        <CardDescription>
          Configure your AI model preferences for task management and scheduling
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
          {selectedModel && (
            <p className="text-sm text-muted-foreground">
              {selectedModel.description}
            </p>
          )}
        </div>

        {hasChanges && (
          <div className="flex justify-end">
            <Button onClick={saveSettings} className="flex items-center gap-2">
              <Save className="h-4 w-4" />
              Save Settings
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
