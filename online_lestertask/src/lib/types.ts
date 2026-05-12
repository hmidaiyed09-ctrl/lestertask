// Base types used across the system
type BaseTask = {
  id: string;
  title: string;
  description: string;
  priority: 'high' | 'medium' | 'low';
  startTime: string; // "HH:mm"
  endTime: string; // "HH:mm"
  reminderTime?: string; // "HH:mm"
  reminderMessage?: string;
  projectId?: string;
  subProjectId?: string;
}

export const dayOfWeekOptions = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'] as const;
export type DayOfWeek = (typeof dayOfWeekOptions)[number];


export type PermanentTask = BaseTask & {
    type: 'permanent';
    dayOfWeek: DayOfWeek[];
}

export type TemporaryTask = BaseTask & {
    type: 'temporary';
    date: Date;
    completed: boolean;
}

export type Task = PermanentTask | TemporaryTask;

export const projectTypes = [
  'Academic',
  'Personal development',
  'Work',
  'Sport',
  'Other',
] as const;

export type ProjectType = (typeof projectTypes)[number];

export type Project = {
    id: string;
    name: string;
    description: string;
    deadline: Date;
    type: ProjectType;
}

export type SubProject = {
    id: string;
    name: string;
    projectId: string; // The parent project
}

export type Post = {
  id: string;
  title: string;
  content: string | null;
  published: boolean;
  createdAt: any; // Firestore Timestamp
  updatedAt: any; // Firestore Timestamp
  userId: string;
};

// Availability System Types
export type ActivityType = 'entertainment' | 'self_development' | 'project_tasks' | 'others';

export type TimeBlock = {
  id?: string;
  label: string;
  type: string;
  startTime: string; // "HH:mm" format
  endTime: string; // "HH:mm" format
  dayOfWeek: DayOfWeek;
  activityType: ActivityType;
  isRecurring: boolean;
  duration?: number; // in minutes
  description?: string;
};

export type Schedule = {
  id: string;
  userId: string;
  name: string;
  description: string;
  timeBlocks: TimeBlock[];
  isDefault: boolean;
  isActive: boolean;
  createdAt: any; // Firestore Timestamp
  updatedAt: any; // Firestore Timestamp
  tags?: string[];
  color?: string; // hex color code for visual identification
};

export type AvailabilityPreferences = {
  defaultScheduleDescription: string;
  workingDays: DayOfWeek[];
  workingHours: {
    start: string; // "HH:mm"
    end: string; // "HH:mm"
  };
  breakTimes: {
    start: string;
    end: string;
    label: string;
  }[];
  timezone: string;
  notifications: {
    conflictAlerts: boolean;
    scheduleReminders: boolean;
    optimizationSuggestions: boolean;
  };
};

export type AvailabilityTemplate = {
  id: string;
  name: string;
  description: string;
  category: 'work' | 'study' | 'personal' | 'mixed';
  timeBlocks: Omit<TimeBlock, 'id'>[];
  isPublic: boolean;
  createdBy?: string;
  usageCount?: number;
};

export type ScheduleConflict = {
  id: string;
  type: 'overlap' | 'gap' | 'overload';
  severity: 'low' | 'medium' | 'high';
  description: string;
  conflictingBlocks: TimeBlock[];
  suggestedResolution?: string;
  autoResolvable: boolean;
};

export type AvailabilityStats = {
  totalHours: number;
  categoryBreakdown: Record<ActivityType, number>;
  busyDays: DayOfWeek[];
  freeSlots: {
    dayOfWeek: DayOfWeek;
    startTime: string;
    endTime: string;
    duration: number;
  }[];
  conflicts: ScheduleConflict[];
};
