'use client';

import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { availabilityService } from '@/lib/firebase/services';
import { useAuth } from '@/hooks/useAuth';
import type { 
  Schedule, 
  TimeBlock, 
  AvailabilityPreferences, 
  ScheduleConflict,
  AvailabilityStats 
} from '@/lib/types';
import { useToast } from '@/hooks/use-toast';

interface AvailabilityContextType {
  // State
  schedules: Schedule[];
  activeSchedule: Schedule | null;
  defaultSchedule: Schedule | null;
  preferences: AvailabilityPreferences | null;
  stats: AvailabilityStats | null;
  conflicts: ScheduleConflict[];
  loading: boolean;
  error: string | null;

  // Schedule Management
  createSchedule: (scheduleData: Partial<Schedule>) => Promise<Schedule | null>;
  updateSchedule: (scheduleId: string, updateData: Partial<Schedule>) => Promise<Schedule | null>;
  deleteSchedule: (scheduleId: string) => Promise<boolean>;
  setDefaultSchedule: (scheduleId: string) => Promise<boolean>;
  setActiveSchedule: (schedule: Schedule) => void;
  duplicateSchedule: (scheduleId: string, newName: string) => Promise<Schedule | null>;

  // Time Block Management
  addTimeBlock: (scheduleId: string, timeBlock: Omit<TimeBlock, 'id'>) => Promise<boolean>;
  updateTimeBlock: (scheduleId: string, timeBlockId: string, updateData: Partial<TimeBlock>) => Promise<boolean>;
  removeTimeBlock: (scheduleId: string, timeBlockId: string) => Promise<boolean>;

  // Preferences Management
  updatePreferences: (preferences: Partial<AvailabilityPreferences>) => Promise<boolean>;

  // Utilities
  refreshData: () => Promise<void>;
  detectConflicts: (timeBlocks: TimeBlock[]) => Promise<ScheduleConflict[]>;
  calculateStats: (scheduleId?: string) => Promise<AvailabilityStats | null>;
  importSchedule: (scheduleData: any) => Promise<Schedule | null>;
  exportSchedule: (scheduleId: string) => any;
}

const AvailabilityContext = createContext<AvailabilityContextType | undefined>(undefined);

export function AvailabilityProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const { toast } = useToast();
  
  // State
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [activeSchedule, setActiveScheduleState] = useState<Schedule | null>(null);
  const [defaultSchedule, setDefaultSchedule] = useState<Schedule | null>(null);
  const [preferences, setPreferences] = useState<AvailabilityPreferences | null>(null);
  const [stats, setStats] = useState<AvailabilityStats | null>(null);
  const [conflicts, setConflicts] = useState<ScheduleConflict[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load initial data when user changes
  useEffect(() => {
    if (user) {
      loadUserData();
    } else {
      resetState();
    }
  }, [user]);

  // Reset state when user logs out
  const resetState = () => {
    setSchedules([]);
    setActiveScheduleState(null);
    setDefaultSchedule(null);
    setPreferences(null);
    setStats(null);
    setConflicts([]);
    setLoading(false);
    setError(null);
  };

  // Load all user data
  const loadUserData = async () => {
    if (!user) return;
    
    try {
      setLoading(true);
      setError(null);
      
      // Load schedules, preferences, and default/active schedules in parallel
      const [userSchedules, userPreferences, userDefaultSchedule, userActiveSchedule] = await Promise.all([
        availabilityService.getUserSchedules(user.uid),
        availabilityService.getUserPreferences(user.uid),
        availabilityService.getDefaultSchedule(user.uid),
        availabilityService.getActiveSchedule(user.uid)
      ]);
      
      setSchedules(userSchedules as Schedule[]);
      setPreferences(userPreferences);
      setDefaultSchedule(userDefaultSchedule as Schedule | null);
      setActiveScheduleState((userActiveSchedule || userDefaultSchedule) as Schedule | null);
      
      // Calculate stats for active schedule
      if (userActiveSchedule || userDefaultSchedule) {
        const scheduleStats = await availabilityService.calculateStats(
          user.uid, 
          ((userActiveSchedule || userDefaultSchedule) as any)?.id
        );
        setStats(scheduleStats as AvailabilityStats | null);
        setConflicts(scheduleStats?.conflicts || []);
      }
      
    } catch (err) {
      console.error('Error loading availability data:', err);
      setError(err instanceof Error ? err.message : 'Failed to load availability data');
      toast({
        variant: 'destructive',
        title: 'Error Loading Data',
        description: 'Failed to load your availability information. Please try again.'
      });
    } finally {
      setLoading(false);
    }
  };

  // Create new schedule
  const createSchedule = async (scheduleData: Partial<Schedule>): Promise<Schedule | null> => {
    if (!user) {
      toast({ variant: 'destructive', title: 'Error', description: 'Please log in to create schedules.' });
      return null;
    }
    
    try {
      const newSchedule = await availabilityService.createSchedule(user.uid, {
        name: scheduleData.name || 'New Schedule',
        description: scheduleData.description || '',
        timeBlocks: scheduleData.timeBlocks || [],
        isDefault: scheduleData.isDefault || false,
        tags: scheduleData.tags || [],
        color: scheduleData.color || '#3b82f6',
        ...scheduleData
      });
      
      await refreshData();
      
      toast({
        title: 'Schedule Created',
        description: `\"${newSchedule.name}\" has been created successfully.`
      });
      
      return newSchedule;
    } catch (err) {
      console.error('Error creating schedule:', err);
      toast({
        variant: 'destructive',
        title: 'Error Creating Schedule',
        description: err instanceof Error ? err.message : 'Failed to create schedule'
      });
      return null;
    }
  };

  // Update existing schedule
  const updateSchedule = async (scheduleId: string, updateData: Partial<Schedule>): Promise<Schedule | null> => {
    if (!user) return null;
    
    try {
      const updatedSchedule = await availabilityService.updateSchedule(scheduleId, user.uid, updateData);
      await refreshData();
      
      toast({
        title: 'Schedule Updated',
        description: 'Your schedule has been updated successfully.'
      });
      
      return updatedSchedule;
    } catch (err) {
      console.error('Error updating schedule:', err);
      toast({
        variant: 'destructive',
        title: 'Error Updating Schedule',
        description: err instanceof Error ? err.message : 'Failed to update schedule'
      });
      return null;
    }
  };

  // Delete schedule
  const deleteSchedule = async (scheduleId: string): Promise<boolean> => {
    if (!user) return false;
    
    try {
      await availabilityService.deleteSchedule(scheduleId, user.uid);
      await refreshData();
      
      toast({
        title: 'Schedule Deleted',
        description: 'The schedule has been deleted successfully.'
      });
      
      return true;
    } catch (err) {
      console.error('Error deleting schedule:', err);
      toast({
        variant: 'destructive',
        title: 'Error Deleting Schedule',
        description: err instanceof Error ? err.message : 'Failed to delete schedule'
      });
      return false;
    }
  };

  // Set schedule as default
  const setDefaultScheduleHandler = async (scheduleId: string): Promise<boolean> => {
    if (!user) return false;
    
    try {
      await availabilityService.setDefaultSchedule(scheduleId, user.uid);
      await refreshData();
      
      toast({
        title: 'Default Schedule Set',
        description: 'This schedule is now your default.'
      });
      
      return true;
    } catch (err) {
      console.error('Error setting default schedule:', err);
      toast({
        variant: 'destructive',
        title: 'Error Setting Default',
        description: err instanceof Error ? err.message : 'Failed to set default schedule'
      });
      return false;
    }
  };

  // Set active schedule (local state only)
  const setActiveSchedule = (schedule: Schedule) => {
    setActiveScheduleState(schedule);
  };

  // Duplicate existing schedule
  const duplicateSchedule = async (scheduleId: string, newName: string): Promise<Schedule | null> => {
    if (!user) return null;
    
    try {
      const originalSchedule = schedules.find(s => s.id === scheduleId);
      if (!originalSchedule) {
        throw new Error('Schedule not found');
      }
      
      const duplicatedSchedule = await createSchedule({
        ...originalSchedule,
        name: newName,
        isDefault: false,
        id: undefined // Remove ID so a new one is generated
      });
      
      return duplicatedSchedule;
    } catch (err) {
      console.error('Error duplicating schedule:', err);
      toast({
        variant: 'destructive',
        title: 'Error Duplicating Schedule',
        description: err instanceof Error ? err.message : 'Failed to duplicate schedule'
      });
      return null;
    }
  };

  // Add time block to schedule
  const addTimeBlock = async (scheduleId: string, timeBlock: Omit<TimeBlock, 'id'>): Promise<boolean> => {
    if (!user) return false;
    
    try {
      await availabilityService.addTimeBlock(scheduleId, user.uid, timeBlock);
      await refreshData();
      
      toast({
        title: 'Time Block Added',
        description: `\"${timeBlock.label}\" has been added to your schedule.`
      });
      
      return true;
    } catch (err) {
      console.error('Error adding time block:', err);
      toast({
        variant: 'destructive',
        title: 'Error Adding Time Block',
        description: err instanceof Error ? err.message : 'Failed to add time block'
      });
      return false;
    }
  };

  // Update time block in schedule
  const updateTimeBlock = async (scheduleId: string, timeBlockId: string, updateData: Partial<TimeBlock>): Promise<boolean> => {
    if (!user) return false;
    
    try {
      const schedule = schedules.find(s => s.id === scheduleId);
      if (!schedule) throw new Error('Schedule not found');
      
      const updatedTimeBlocks = schedule.timeBlocks.map(block => 
        block.id === timeBlockId ? { ...block, ...updateData } : block
      );
      
      await updateSchedule(scheduleId, { timeBlocks: updatedTimeBlocks });
      return true;
    } catch (err) {
      console.error('Error updating time block:', err);
      toast({
        variant: 'destructive',
        title: 'Error Updating Time Block',
        description: err instanceof Error ? err.message : 'Failed to update time block'
      });
      return false;
    }
  };

  // Remove time block from schedule
  const removeTimeBlock = async (scheduleId: string, timeBlockId: string): Promise<boolean> => {
    if (!user) return false;
    
    try {
      const schedule = schedules.find(s => s.id === scheduleId);
      if (!schedule) throw new Error('Schedule not found');
      
      const timeBlockToRemove = schedule.timeBlocks.find(block => block.id === timeBlockId);
      if (!timeBlockToRemove) throw new Error('Time block not found');
      
      await availabilityService.removeTimeBlock(scheduleId, user.uid, timeBlockToRemove);
      await refreshData();
      
      toast({
        title: 'Time Block Removed',
        description: 'The time block has been removed from your schedule.'
      });
      
      return true;
    } catch (err) {
      console.error('Error removing time block:', err);
      toast({
        variant: 'destructive',
        title: 'Error Removing Time Block',
        description: err instanceof Error ? err.message : 'Failed to remove time block'
      });
      return false;
    }
  };

  // Update user preferences
  const updatePreferences = async (newPreferences: Partial<AvailabilityPreferences>): Promise<boolean> => {
    if (!user) return false;
    
    try {
      const updatedPreferences: AvailabilityPreferences = { 
        defaultScheduleDescription: preferences?.defaultScheduleDescription || 'I am free all week',
        workingDays: preferences?.workingDays || ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'],
        workingHours: preferences?.workingHours || { start: '09:00', end: '17:00' },
        breakTimes: preferences?.breakTimes || [],
        timezone: preferences?.timezone || 'UTC',
        notifications: preferences?.notifications || {
          conflictAlerts: true,
          scheduleReminders: true,
          optimizationSuggestions: true
        },
        ...newPreferences 
      };
      await availabilityService.updateUserPreferences(user.uid, updatedPreferences);
      setPreferences(updatedPreferences);
      
      toast({
        title: 'Preferences Updated',
        description: 'Your availability preferences have been saved.'
      });
      
      return true;
    } catch (err) {
      console.error('Error updating preferences:', err);
      toast({
        variant: 'destructive',
        title: 'Error Updating Preferences',
        description: err instanceof Error ? err.message : 'Failed to update preferences'
      });
      return false;
    }
  };

  // Refresh all data
  const refreshData = async (): Promise<void> => {
    await loadUserData();
  };

  // Detect conflicts in time blocks
  const detectConflicts = async (timeBlocks: TimeBlock[]): Promise<ScheduleConflict[]> => {
    if (!user) return [];
    
    try {
      return await availabilityService.detectConflicts(user.uid, timeBlocks);
    } catch (err) {
      console.error('Error detecting conflicts:', err);
      return [];
    }
  };

  // Calculate statistics
  const calculateStats = async (scheduleId?: string): Promise<AvailabilityStats | null> => {
    if (!user) return null;
    
    try {
      return await availabilityService.calculateStats(user.uid, scheduleId);
    } catch (err) {
      console.error('Error calculating stats:', err);
      return null;
    }
  };

  // Import schedule from external data
  const importSchedule = async (scheduleData: any): Promise<Schedule | null> => {
    try {
      // Validate and transform imported data
      const processedData = {
        name: scheduleData.name || 'Imported Schedule',
        description: scheduleData.description || 'Imported from external source',
        timeBlocks: scheduleData.timeBlocks || [],
        isDefault: false,
        tags: scheduleData.tags || ['imported'],
        color: scheduleData.color || '#8b5cf6'
      };
      
      return await createSchedule(processedData);
    } catch (err) {
      console.error('Error importing schedule:', err);
      toast({
        variant: 'destructive',
        title: 'Import Failed',
        description: 'Failed to import schedule. Please check the data format.'
      });
      return null;
    }
  };

  // Export schedule data
  const exportSchedule = (scheduleId: string) => {
    const schedule = schedules.find(s => s.id === scheduleId);
    if (!schedule) {
      toast({
        variant: 'destructive',
        title: 'Export Failed',
        description: 'Schedule not found.'
      });
      return null;
    }
    
    // Remove sensitive data and prepare for export
    const exportData = {
      name: schedule.name,
      description: schedule.description,
      timeBlocks: schedule.timeBlocks.map(block => ({
        label: block.label,
        type: block.type,
        startTime: block.startTime,
        endTime: block.endTime,
        dayOfWeek: block.dayOfWeek,
        activityType: block.activityType,
        isRecurring: block.isRecurring,
        description: block.description
      })),
      tags: schedule.tags,
      color: schedule.color,
      exportedAt: new Date().toISOString(),
      version: '1.0'
    };
    
    return exportData;
  };

  const value: AvailabilityContextType = {
    // State
    schedules,
    activeSchedule,
    defaultSchedule,
    preferences,
    stats,
    conflicts,
    loading,
    error,

    // Schedule Management
    createSchedule,
    updateSchedule,
    deleteSchedule,
    setDefaultSchedule: setDefaultScheduleHandler,
    setActiveSchedule,
    duplicateSchedule,

    // Time Block Management
    addTimeBlock,
    updateTimeBlock,
    removeTimeBlock,

    // Preferences Management
    updatePreferences,

    // Utilities
    refreshData,
    detectConflicts,
    calculateStats,
    importSchedule,
    exportSchedule,
  };

  return (
    <AvailabilityContext.Provider value={value}>
      {children}
    </AvailabilityContext.Provider>
  );
}

export function useAvailability() {
  const context = useContext(AvailabilityContext);
  if (context === undefined) {
    throw new Error('useAvailability must be used within an AvailabilityProvider');
  }
  return context;
}

export { AvailabilityContext };