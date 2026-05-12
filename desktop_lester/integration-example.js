// Desktop Notification Integration Example
// Add this code to your existing web application to enable desktop notifications

// 1. Create a notification utility hook (save as src/hooks/useDesktopNotifications.ts)
/*
import { useCallback } from 'react';

export const useDesktopNotifications = () => {
  const showTaskReminder = useCallback((task, options = {}) => {
    if (window.desktopNotifications) {
      return window.desktopNotifications.showTaskReminder(task, options);
    }
    // Fallback for web version
    console.log('Task reminder:', task.title);
  }, []);

  const showDeadlineAlert = useCallback((task, options = {}) => {
    if (window.desktopNotifications) {
      return window.desktopNotifications.showDeadlineAlert(task, options);
    }
    // Fallback for web version
    console.log('Deadline alert:', task.title);
  }, []);

  const showNotification = useCallback((title, body, options = {}) => {
    if (window.desktopNotifications) {
      return window.desktopNotifications.showNotification(title, body, options);
    }
    // Fallback for web version
    console.log('Notification:', title, body);
  }, []);

  const isDesktopApp = typeof window !== 'undefined' && !!window.desktopNotifications;

  return {
    showTaskReminder,
    showDeadlineAlert,
    showNotification,
    isDesktopApp
  };
};
*/

// 2. Add to your TaskContext (src/context/TaskContext.tsx)
/*
import { useDesktopNotifications } from '@/hooks/useDesktopNotifications';

// Inside your TaskProvider component:
const { showTaskReminder, showDeadlineAlert } = useDesktopNotifications();

// Add notification scheduling when creating/updating tasks
const addTask = useCallback((task) => {
  // Your existing task creation logic...
  
  // Schedule notifications for the task
  scheduleTaskNotifications(task);
}, []);

const scheduleTaskNotifications = useCallback((task) => {
  if (!task.dueDate) return;
  
  const now = new Date();
  const dueDate = new Date(task.dueDate);
  const timeDiff = dueDate.getTime() - now.getTime();
  
  // Schedule reminder 1 hour before due date
  const oneHourBefore = timeDiff - (60 * 60 * 1000);
  if (oneHourBefore > 0) {
    setTimeout(() => {
      showTaskReminder(task, { persistent: task.priority === 'high' });
    }, oneHourBefore);
  }
  
  // Schedule deadline alert at due time
  if (timeDiff > 0) {
    setTimeout(() => {
      showDeadlineAlert(task, { urgent: true, persistent: true });
    }, timeDiff);
  }
}, [showTaskReminder, showDeadlineAlert]);
*/

// 3. Add to your task management page (src/app/task-management/page.tsx)
/*
import { useDesktopNotifications } from '@/hooks/useDesktopNotifications';

// Inside your component:
const { showTaskReminder, showDeadlineAlert, isDesktopApp } = useDesktopNotifications();

// Add notification buttons to your task actions
const TaskActions = ({ task }) => (
  <div className="flex gap-2">
    {isDesktopApp && (
      <>
        <Button
          size="sm"
          variant="outline"
          onClick={() => showTaskReminder(task, { persistent: false })}
        >
          Test Reminder
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={() => showDeadlineAlert(task, { urgent: true })}
        >
          Test Alert
        </Button>
      </>
    )}
    // Your existing actions...
  </div>
);
*/

// 4. Add notification settings to your settings page
/*
// In your settings component:
import { useDesktopNotifications } from '@/hooks/useDesktopNotifications';

const NotificationSettings = () => {
  const { isDesktopApp } = useDesktopNotifications();
  
  if (!isDesktopApp) {
    return (
      <div className="p-4 bg-blue-50 rounded-lg">
        <h3 className="font-semibold">Enhanced Notifications</h3>
        <p className="text-sm text-gray-600">
          Install the desktop app to get system notifications and persistent alerts.
        </p>
      </div>
    );
  }
  
  return (
    <div data-settings-container className="space-y-4">
      <h3 className="text-lg font-semibold">Desktop Notifications</h3>
      <p className="text-sm text-gray-600">
        Notification settings are managed through the system tray menu or will appear here automatically.
      </p>
      // The desktop app will automatically inject settings here
    </div>
  );
};
*/

// 5. Example of checking for overdue tasks and sending notifications
/*
// Add this to a useEffect in your main dashboard or task context:
useEffect(() => {
  const checkOverdueTasks = () => {
    const now = new Date();
    
    tasks.forEach(task => {
      if (task.dueDate && new Date(task.dueDate) < now && !task.completed) {
        showDeadlineAlert(task, {
          urgent: true,
          persistent: true,
          title: 'Overdue Task!',
          body: `Task "${task.title}" is overdue!`
        });
      }
    });
  };
  
  // Check every 30 minutes
  const interval = setInterval(checkOverdueTasks, 30 * 60 * 1000);
  
  return () => clearInterval(interval);
}, [tasks, showDeadlineAlert]);
*/

// 6. Example of daily task summary notification
/*
const showDailySummary = useCallback(() => {
  const today = new Date();
  const todayTasks = tasks.filter(task => 
    task.dueDate && isSameDay(new Date(task.dueDate), today)
  );
  
  if (todayTasks.length > 0) {
    showNotification(
      'Daily Task Summary',
      `You have ${todayTasks.length} tasks due today`,
      { persistent: false }
    );
  }
}, [tasks, showNotification]);

// Schedule daily summary at 9 AM
useEffect(() => {
  const scheduleDaily = () => {
    const now = new Date();
    const tomorrow9AM = new Date(now);
    tomorrow9AM.setDate(tomorrow9AM.getDate() + 1);
    tomorrow9AM.setHours(9, 0, 0, 0);
    
    const timeUntil9AM = tomorrow9AM.getTime() - now.getTime();
    
    setTimeout(() => {
      showDailySummary();
      // Schedule for next day
      setInterval(showDailySummary, 24 * 60 * 60 * 1000);
    }, timeUntil9AM);
  };
  
  scheduleDaily();
}, [showDailySummary]);
*/

console.log('Desktop notification integration examples loaded');
console.log('Copy the relevant code sections to your web application files');