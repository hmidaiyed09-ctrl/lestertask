
'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import type { Task } from '@/lib/types';
import { saveToLocalStorage, loadFromLocalStorage, STORAGE_KEYS } from '@/lib/localStorage';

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

  const addTask = (task: Task) => {
    setTasks(prev => [task, ...prev]);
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
  };

  const clearAllTasks = () => {
    setTasks([]);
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
