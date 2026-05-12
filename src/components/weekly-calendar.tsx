'use client';

import { useMemo, useState } from 'react';
import { format, startOfWeek, addDays, isSameDay, isToday } from 'date-fns';
import type { Task } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { AlertTriangle, Clock, BellRing, ZoomIn, ZoomOut } from 'lucide-react';
import { Slider } from '@/components/ui/slider';
import { formatTime24Hour, formatTimeRange24Hour } from '@/lib/time-utils';

const dayOfWeekOptions = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'] as const;

interface WeeklyCalendarProps {
  tasks: Task[];
  onToggleTask: (taskId: string) => void;
}

const PriorityIcon = ({ priority }: { priority: 'high' | 'medium' | 'low' }) => {
  const priorityConfig = {
    high: { color: 'text-destructive' },
    medium: { color: 'text-yellow-500' },
    low: { color: 'text-green-500' },
  };
  return <AlertTriangle className={cn('h-3 w-3', priorityConfig[priority].color)} />;
};

export function WeeklyCalendar({ tasks, onToggleTask }: WeeklyCalendarProps) {
  const [zoom, setZoom] = useState(1);
  
  const hours = Array.from({ length: 24 }, (_, i) => `${i.toString().padStart(2, '0')}:00`);
  const BASE_HOUR_HEIGHT_REM = 3; // Base height for each hour slot
  const hourHeight = BASE_HOUR_HEIGHT_REM * zoom;

  const weekDays = useMemo(() => {
    const today = new Date();
    const startOfCurrentWeek = startOfWeek(today, { weekStartsOn: 0 }); // Start on Sunday
    
    return Array.from({ length: 7 }, (_, index) => {
      const date = addDays(startOfCurrentWeek, index);
      const dayOfWeekName = dayOfWeekOptions[date.getDay()];
      
      // Get tasks for this day
      const dayTasks = tasks.filter(task => {
        if (task.type === 'permanent') {
          return task.dayOfWeek.includes(dayOfWeekName);
        }
        if (task.type === 'temporary') {
          return isSameDay(task.date, date);
        }
        return false;
      });

      return {
        date,
        dayName: dayOfWeekName,
        displayName: format(date, 'EEE'),
        displayDate: format(date, 'd'),
        fullDate: format(date, 'MMM d'),
        isToday: isToday(date),
        tasks: dayTasks,
      };
    });
  }, [tasks]);

  const parseTimeToMinutes = (time: string) => {
    if (!time || !time.includes(':')) return 0;
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes;
  };

  const getPriorityColor = (priority: 'high' | 'medium' | 'low', completed: boolean = false) => {
    if (completed) return 'bg-muted/50 text-muted-foreground border-muted';
    
    switch (priority) {
      case 'high': return 'bg-destructive/20 text-destructive-foreground border-destructive/40';
      case 'medium': return 'bg-yellow-500/20 text-yellow-200 border-yellow-400/40';
      case 'low': return 'bg-green-500/20 text-green-200 border-green-400/40';
      default: return 'bg-muted/50 text-muted-foreground border-muted';
    }
  };

  return (
    <div className="space-y-4">
      {/* Zoom Controls */}
      <div className="flex items-center gap-4 p-4 bg-card rounded-lg border">
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setZoom(Math.max(0.5, zoom - 0.25))}
            disabled={zoom <= 0.5}
          >
            <ZoomOut className="h-4 w-4" />
          </Button>
          <span className="text-sm font-medium min-w-[60px] text-center">
            {Math.round(zoom * 100)}%
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setZoom(Math.min(2, zoom + 0.25))}
            disabled={zoom >= 2}
          >
            <ZoomIn className="h-4 w-4" />
          </Button>
        </div>
        <div className="flex-1 max-w-[200px]">
          <Slider
            value={[zoom]}
            onValueChange={([value]) => setZoom(value)}
            min={0.5}
            max={2}
            step={0.25}
            className="w-full"
          />
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="relative border rounded-lg bg-card overflow-auto">
        <div className="grid grid-cols-8 min-w-[800px]">
          {/* Time Column */}
          <div className="sticky left-0 top-0 z-20 bg-card/95 backdrop-blur-sm border-r">
            <div className="h-12 border-b flex items-center justify-center font-semibold text-muted-foreground">
              Time
            </div>
            {hours.map(hour => (
              <div 
                key={hour} 
                style={{ height: `${hourHeight}rem` }} 
                className="border-b flex items-center justify-center text-xs text-muted-foreground"
              >
                {hour}
              </div>
            ))}
          </div>

          {/* Day Columns */}
          {weekDays.map(day => (
            <div key={day.dayName} className="col-span-1 border-r">
              <div className={cn(
                "sticky top-0 z-20 bg-card/95 backdrop-blur-sm h-12 border-b flex flex-col items-center justify-center font-semibold capitalize",
                day.isToday && "bg-primary/10 text-primary"
              )}>
                <span className="text-sm">{day.displayName}</span>
                <span className={cn(
                  "text-xs",
                  day.isToday && "bg-primary text-primary-foreground rounded-full w-5 h-5 flex items-center justify-center"
                )}>
                  {day.displayDate}
                </span>
              </div>
              
              <div className="relative">
                {/* Hour grid lines */}
                {hours.map((_, hourIndex) => (
                  <div 
                    key={`${day.dayName}-line-${hourIndex}`} 
                    style={{ height: `${hourHeight}rem` }} 
                    className="border-b"
                  />
                ))}

                {/* Task Blocks */}
                {day.tasks.map((task, index) => {
                  const startMinutes = parseTimeToMinutes(task.startTime);
                  const endMinutes = parseTimeToMinutes(task.endTime);
                  const durationMinutes = endMinutes - startMinutes;

                  if (durationMinutes <= 0) return null;

                  const top = (startMinutes / 60) * hourHeight;
                  const height = (durationMinutes / 60) * hourHeight;
                  const isCompleted = task.type === 'temporary' && (task as any).completed;
                  
                  return (
                    <div
                      key={`${day.dayName}-task-${task.id}`}
                      className={cn(
                        "absolute w-full rounded-md p-2 text-xs leading-tight border overflow-hidden z-10 cursor-pointer transition-all hover:shadow-md",
                        getPriorityColor(task.priority, isCompleted),
                        isCompleted && "opacity-70"
                      )}
                      style={{
                        top: `${top}rem`,
                        height: `${height}rem`,
                        left: '2px',
                        right: '2px',
                        width: 'calc(100% - 4px)'
                      }}
                    >
                      <div className="flex items-start gap-1 mb-1">
                        {task.type === 'temporary' ? (
                          <Checkbox
                            id={`${task.id}-${day.dayName}`}
                            checked={(task as any).completed || false}
                            onCheckedChange={() => onToggleTask(task.id)}
                            className="size-3 mt-0.5"
                          />
                        ) : (
                          <Clock className="size-3 text-current mt-0.5 opacity-70" />
                        )}
                        <div className="flex-1 min-w-0">
                          <Badge 
                            variant={task.type === 'permanent' ? 'secondary' : 'outline'}
                            className="text-xs px-1 py-0 mb-1"
                          >
                            {task.type}
                          </Badge>
                          <p className={cn(
                            "font-semibold text-xs leading-tight",
                            isCompleted && "line-through"
                          )}>
                            {task.title}
                          </p>
                        </div>
                        <PriorityIcon priority={task.priority} />
                      </div>
                      
                      {height > 2 && task.description && (
                        <p className="text-xs opacity-80 mb-1 overflow-hidden" style={{
                          display: '-webkit-box',
                          WebkitLineClamp: Math.max(1, Math.floor(height / 1.2) - 2),
                          WebkitBoxOrient: 'vertical'
                        }}>
                          {task.description}
                        </p>
                      )}
                      
                      <div className="flex items-center justify-between text-xs opacity-80">
                        <span>{formatTimeRange24Hour(task.startTime, task.endTime)}</span>
                        {task.reminderTime && (
                          <div className="flex items-center gap-1">
                            <BellRing className="h-2 w-2" />
                            <span>{formatTime24Hour(task.reminderTime)}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}