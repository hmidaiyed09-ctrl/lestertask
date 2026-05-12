
'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { isPast } from 'date-fns';
import type { Task } from '@/lib/types';
import { saveToLocalStorage, loadFromLocalStorage, STORAGE_KEYS } from '@/lib/localStorage';
import { WindowsNotificationService } from '../lib/windowsNotifier';

type TaskContextType = {
  tasks: Task[];
  addTask: (task: Task) => void;
  updateTask: (task: Task) => void;
  deleteTasks: (taskIds: string[]) => void;
  clearAllTasks: () => void;
  toggleTaskCompleted: (taskId: string) => void;
};

const TaskContext = createContext<TaskContextType | undefined>(undefined);

export function TaskProvider({ children }: { children: ReactNode }) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [notifiedReminders, setNotifiedReminders] = useState<Set<string>>(new Set());

  // Load tasks from localStorage on component mount
  useEffect(() => {
    const savedTasks = loadFromLocalStorage(STORAGE_KEYS.TASKS, []);
    setTasks(savedTasks);
    setIsLoaded(true);
  }, []);

  // Save tasks to localStorage whenever tasks change (but not on initial load)
  useEffect(() => {
    if (isLoaded) {
      saveToLocalStorage(STORAGE_KEYS.TASKS, tasks);
    }
  }, [tasks, isLoaded]);

  // Effect for scheduling reminder notifications
  useEffect(() => {
    const reminderInterval = setInterval(() => {
      if (!WindowsNotificationService.isAvailable()) {
        return;
      }

      const now = new Date();
      tasks.forEach(task => {
        if (
          task.reminderTime &&
          !notifiedReminders.has(task.id)
        ) {
          // Parse the reminder time (HH:mm)
          const [hours, minutes] = task.reminderTime.split(':').map(Number);
          let reminderDate: Date | null = null;

          if (task.type === 'temporary' && task.date) {
            reminderDate = new Date(task.date);
            reminderDate.setHours(hours, minutes, 0, 0);
          } else if (task.type === 'permanent' && task.dayOfWeek) {
            // Check if today is one of the scheduled days
            const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
            const todayDay = days[now.getDay()];

            if (task.dayOfWeek.includes(todayDay as any)) {
              reminderDate = new Date();
              reminderDate.setHours(hours, minutes, 0, 0);
            }
          }

          // Check if it's time for the reminder
          // We check if the reminder time is in the past (meaning it's due)
          // AND if it's within the last minute (to avoid notifying for old tasks on reload)
          if (reminderDate && isPast(reminderDate)) {
            // Optional: Add a check to ensure we don't notify for tasks way in the past
            // e.g., if (differenceInMinutes(now, reminderDate) < 1)

            WindowsNotificationService.showNotification(
              'Task Reminder',
              task.reminderMessage || `Your task "${task.title}" is due now.`
            );

            setNotifiedReminders(prev => new Set(prev).add(task.id));
          }
        }
      });
    }, 10000); // Check every 10 seconds

    return () => clearInterval(reminderInterval);
  }, [tasks, notifiedReminders]);


  const addTask = (task: Task) => {
    setTasks(prev => [task, ...prev]);
    WindowsNotificationService.showNotification('New Task Added', `Task "${task.title}" has been created.`);
  };

  const updateTask = (updatedTask: Task) => {
    setTasks(prev => prev.map(t => (t.id === updatedTask.id ? updatedTask : t)));
  };

  const toggleTaskCompleted = (taskId: string) => {
    setTasks(prevTasks => prevTasks.map(task => {
      if (task.id === taskId && task.type === 'temporary') {
        return { ...task, completed: !task.completed };
      }
      return task;
    }));
  };

  const deleteTasks = (taskIds: string[]) => {
    const idSet = new Set(taskIds);
    setTasks(prev => prev.filter(t => !idSet.has(t.id)));
    // Also remove from notified reminders to reset notification state
    setNotifiedReminders(prev => {
      const newSet = new Set(prev);
      taskIds.forEach(id => newSet.delete(id));
      return newSet;
    });
  };

  const clearAllTasks = () => {
    setTasks([]);
    setNotifiedReminders(new Set());
  };

  const value = { tasks, addTask, updateTask, deleteTasks, clearAllTasks, toggleTaskCompleted };

  return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>;
}

export function useTasks() {
  const context = useContext(TaskContext);
  if (context === undefined) {
    throw new Error('useTasks must be used within a TaskProvider');
  }
  return context;
}
