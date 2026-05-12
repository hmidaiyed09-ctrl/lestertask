
'use client';

import { useState } from 'react';
import { useTasks } from '@/context/TaskContext';
import { useToast } from '@/hooks/use-toast';
import { getQuickAddTaskSuggestion } from '@/app/ai-scheduler/actions';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Sparkles, Loader2, AlertTriangle } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { getCurrentGeminiModelClient } from '@/lib/ai-utils';

export function QuickAddBar() {
  const { addTask } = useTasks();
  const { toast } = useToast();
  const [text, setText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    setIsLoading(true);
    setError(null);
    const apiKey = localStorage.getItem('googleApiKey');
    if (!apiKey) {
      setError('AI not configured. Please set your API key in the AI section.');
      setIsLoading(false);
      return;
    }

    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const model = getCurrentGeminiModelClient();
    const result = await getQuickAddTaskSuggestion({ naturalLanguageText: text, timezone }, apiKey, model);

    if (result.success && result.data) {
      if (result.data.length === 0) {
        toast({
          variant: 'destructive',
          title: 'No Tasks Found',
          description: "The AI couldn't identify any tasks in your request. Please try rephrasing.",
        });
      } else {
        result.data.forEach(data => {
          addTask({
            id: uuidv4(),
            title: data.title,
            description: data.description,
            priority: data.priority,
            startTime: data.startTime,
            endTime: data.endTime,
            type: 'temporary',
            date: new Date(`${data.date}T00:00:00`), // Prevent timezone issues
            completed: false,
          });
        });
        toast({
          title: `${result.data.length} ${result.data.length > 1 ? 'Tasks' : 'Task'} Created!`,
          description: 'The new task(s) have been added to your lists.',
        });
        setText(''); // Clear input on success
      }
    } else {
      setError(result.error || 'Failed to create tasks.');
      toast({
        variant: 'destructive',
        title: 'Task Creation Failed',
        description: result.error || 'The AI could not understand your request. Please try rephrasing.',
      });
    }
    setIsLoading(false);
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <form onSubmit={handleCreateTask} className="flex w-full items-center space-x-2">
        <div className="relative flex-1">
          <Sparkles className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
          <Input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Quick add a task using AI... (e.g., 'call mom tomorrow at 5pm')"
            className="pl-9"
            disabled={isLoading}
          />
        </div>
        <Button type="submit" disabled={isLoading || !text.trim()}>
          {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Add Task'}
        </Button>
      </form>
      {error && (
        <p className="text-xs text-destructive flex items-center gap-1 mt-1.5"><AlertTriangle className="h-3 w-3" />{error}</p>
      )}
    </div>
  );
}
