
'use client';

import { format, isSameDay } from 'date-fns';
import Link from 'next/link';
import type { Task, PermanentTask, TemporaryTask } from '@/lib/types';
import { useTasks } from '@/context/TaskContext';
import { cn } from '@/lib/utils';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CalendarIcon, AlertTriangle, Clock, Pencil, BellRing, ListChecks, Sparkles, Calendar, List } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { getDailyBriefing } from './actions';
import { useState, useEffect, useMemo } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { WeeklyCalendar } from '@/components/weekly-calendar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const dayOfWeekOptions = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'] as const;
const priorityOrder = { high: 1, medium: 2, low: 3 };

// Type guard function
const isTemporaryTask = (task: Task): task is TemporaryTask => {
  return task.type === 'temporary';
};

export default function ToDoPage() {
  const { tasks, toggleTaskCompleted } = useTasks();
  const [briefing, setBriefing] = useState('');
  const [isBriefingLoading, setIsBriefingLoading] = useState(true);
  const [briefingError, setBriefingError] = useState<string | null>(null);
  const [activeView, setActiveView] = useState('today');

  const handleToggleTask = (taskId: string) => {
    toggleTaskCompleted(taskId);
  };
  
  const PriorityIcon = ({ priority }: { priority: 'high' | 'medium' | 'low' }) => {
    const priorityConfig = {
      high: { color: 'text-destructive' },
      medium: { color: 'text-yellow-500' },
      low: { color: 'text-green-500' },
    };
    return <AlertTriangle className={cn('h-4 w-4', priorityConfig[priority].color)} />;
  };
  
  const todaysTasks = useMemo(() => {
    const today = new Date();
    const dayOfWeekName = dayOfWeekOptions[today.getDay()];

    return tasks.filter(task => {
      if (task.type === 'permanent') {
        return task.dayOfWeek.includes(dayOfWeekName);
      }
      if (task.type === 'temporary') {
        return isSameDay(task.date, today);
      }
      return false;
    }).sort((a, b) => {
        const aCompleted = isTemporaryTask(a) && a.completed;
        const bCompleted = isTemporaryTask(b) && b.completed;
        if (aCompleted !== bCompleted) return aCompleted ? 1 : -1;
        
        const priorityComparison = priorityOrder[a.priority] - priorityOrder[b.priority];
        if (priorityComparison !== 0) return priorityComparison;

        return a.startTime.localeCompare(b.startTime);
     });
  }, [tasks]);


  useEffect(() => {
    const fetchBriefing = async () => {
      setBriefingError(null);
      const apiKey = localStorage.getItem('googleApiKey');
      // Don't fetch if no API key or no tasks for today
      if (!apiKey || todaysTasks.length === 0) {
        setIsBriefingLoading(false);
        return;
      }
      
      setIsBriefingLoading(true);

      const taskSummary = todaysTasks
        .map(t => `- ${t.title} (Priority: ${t.priority})`)
        .join('\n');
      
      const result = await getDailyBriefing({ tasks: taskSummary }, apiKey);

      if (result.success && result.data) {
        setBriefing(result.data.briefing);
      } else {
        if (!result.error?.includes('API Key')) {
            setBriefingError(result.error || 'An unexpected error occurred while fetching your daily briefing.');
        }
      }
      
      setIsBriefingLoading(false);
    };

    fetchBriefing();
  }, [todaysTasks]);

  return (
    <div className="flex flex-col h-full bg-background">
      <header className="flex items-center justify-between p-4 border-b">
        <h1 className="text-2xl font-bold text-foreground flex items-center gap-2 hover:bg-blue-100 hover:text-blue-700 dark:hover:bg-blue-900/20 dark:hover:text-blue-300 px-2 py-1 rounded-md transition-colors">
          <ListChecks className="text-primary"/> 
          {activeView === 'today' ? "Today's To-Do List" : "Weekly Calendar"}
        </h1>
        <Tabs value={activeView} onValueChange={setActiveView} className="w-auto">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="today" className="flex items-center gap-2">
              <List className="h-4 w-4" />
              Today
            </TabsTrigger>
            <TabsTrigger value="week" className="flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              Week
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </header>
      <main className="flex-1 p-4 md:p-6 overflow-y-auto">
        <Tabs value={activeView} onValueChange={setActiveView} className="h-full">
          <TabsContent value="today" className="h-full mt-0">
            {isBriefingLoading && todaysTasks.length > 0 && typeof window !== 'undefined' && localStorage.getItem('googleApiKey') ? (
                <Alert className="mb-6 flex items-center gap-3">
                    <Skeleton className="h-5 w-5 rounded-full" />
                    <div className="space-y-2 w-full">
                        <Skeleton className="h-4 w-1/3" />
                        <Skeleton className="h-4 w-full" />
                    </div>
                </Alert>
            ) : briefing && !briefingError && (
                <Alert className="mb-6 bg-accent border-primary/20">
                    <Sparkles className="h-4 w-4 text-primary" />
                    <AlertTitle className="text-primary font-semibold">Your Daily Briefing</AlertTitle>
                    <AlertDescription className="text-foreground/80">
                        {briefing}
                    </AlertDescription>
                </Alert>
            )}
            {briefingError && (
                 <Alert variant="destructive" className="mb-6">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertTitle>Could Not Generate Briefing</AlertTitle>
                    <AlertDescription>
                        {briefingError}
                    </AlertDescription>
                </Alert>
            )}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {todaysTasks.map(task => (
                    <Card key={task.id} className={cn('flex flex-col group transition-transform duration-300 ease-in-out hover:-translate-y-1', task.type === 'temporary' && (task as any).completed && 'bg-muted/50 opacity-70')}>
                        <CardHeader>
                            <CardTitle className="flex justify-between items-start">
                               <div className="flex items-center gap-3">
                                {task.type === 'temporary' ? (
                                    <Checkbox id={task.id} checked={(task as any).completed || false} onCheckedChange={() => handleToggleTask(task.id)} className="size-5" />
                                ) : (
                                    <Clock className="size-5 text-muted-foreground mt-0.5" />
                                )}
                                 <label htmlFor={task.id} className={cn('font-medium text-base leading-tight', task.type === 'temporary' && (task as any).completed && 'line-through text-muted-foreground')}>
                                    {task.title}
                                 </label>
                               </div>
                               <div className="flex items-center gap-1">
                                    <Badge variant={task.type === 'permanent' ? 'secondary' : 'outline'}>{task.type}</Badge>
                               </div>
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="flex-1 flex flex-col justify-between space-y-3">
                            <p className="text-sm text-muted-foreground min-h-[40px] flex-1">{task.description}</p>
                            <div className="space-y-2 text-sm text-muted-foreground pt-2 border-t">
                               <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-1.5">
                                        <PriorityIcon priority={task.priority} />
                                        <span className='capitalize'>{task.priority}</span>
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                        <Clock className="h-4 w-4" />
                                        <span className='text-xs'>
                                            {task.startTime} - {task.endTime}
                                        </span>
                                    </div>
                               </div>
                               <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-1.5">
                                        <CalendarIcon className="h-4 w-4" />
                                        <span className='text-xs'>
                                            {task.type === 'permanent' 
                                                ? `Every ${task.dayOfWeek.map(d => d.charAt(0).toUpperCase() + d.slice(1)).join(', ')}` 
                                                : format(task.date, 'PP')
                                            }
                                        </span>
                                   </div>
                               </div>
                               {task.reminderTime && (
                                    <div className="flex items-center gap-1.5 text-primary pt-2 border-t mt-2">
                                        <BellRing className="h-4 w-4" />
                                        <span className="text-xs font-medium">
                                            {task.reminderTime}
                                            {task.reminderMessage && <span className="text-muted-foreground italic ml-2">"{task.reminderMessage}"</span>}
                                        </span>
                                    </div>
                               )}
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>
            {todaysTasks.length === 0 && (
                <div className="text-center py-16 text-muted-foreground">
                    <p>No tasks for today. Enjoy your day!</p>
                </div>
            )}
          </TabsContent>
          
          <TabsContent value="week" className="h-full mt-0">
            <WeeklyCalendar tasks={tasks} onToggleTask={handleToggleTask} />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
