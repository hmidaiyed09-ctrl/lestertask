// Utility functions for localStorage operations
export const STORAGE_KEYS = {
  PROJECTS: 'lestertask_projects',
  TASKS: 'lestertask_tasks',
  SUB_PROJECTS: 'lestertask_sub_projects',
  AI_SETTINGS: 'lestertask_ai_settings',
} as const;

// Generic localStorage functions with error handling
export function saveToLocalStorage<T>(key: string, data: T): void {
  try {
    if (typeof window !== 'undefined') {
      localStorage.setItem(key, JSON.stringify(data));
    }
  } catch (error) {
    console.error(`Error saving to localStorage (${key}):`, error);
  }
}

export function loadFromLocalStorage<T>(key: string, defaultValue: T): T {
  try {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem(key);
      if (stored) {
        const parsed = JSON.parse(stored);
        // Handle Date objects in tasks and projects
        if (key === STORAGE_KEYS.TASKS) {
          return (parsed as any[]).map((task: any) => ({
            ...task,
            date: task.date ? new Date(task.date) : undefined,
          })) as T;
        }
        if (key === STORAGE_KEYS.PROJECTS) {
          return (parsed as any[]).map((project: any) => ({
            ...project,
            deadline: new Date(project.deadline),
          })) as T;
        }
        return parsed;
      }
    }
  } catch (error) {
    console.error(`Error loading from localStorage (${key}):`, error);
  }
  return defaultValue;
}

export function removeFromLocalStorage(key: string): void {
  try {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(key);
    }
  } catch (error) {
    console.error(`Error removing from localStorage (${key}):`, error);
  }
}

export function clearAllLocalStorage(): void {
  try {
    if (typeof window !== 'undefined') {
      Object.values(STORAGE_KEYS).forEach(key => {
        localStorage.removeItem(key);
      });
    }
  } catch (error) {
    console.error('Error clearing localStorage:', error);
  }
}
