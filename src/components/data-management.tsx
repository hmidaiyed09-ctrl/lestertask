'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useProjects } from '@/context/ProjectContext';
import { useTasks } from '@/context/TaskContext';
import { useSubProjects } from '@/context/SubProjectContext';
import { clearAllLocalStorage, STORAGE_KEYS } from '@/lib/localStorage';
import { Download, Upload, Trash2, Database } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export function DataManagement() {
  const { projects, clearAllProjects } = useProjects();
  const { tasks, clearAllTasks } = useTasks();
  const { subProjects, clearAllSubProjects } = useSubProjects();
  const { toast } = useToast();

  const exportData = () => {
    try {
      const data = {
        projects,
        tasks,
        subProjects,
        exportDate: new Date().toISOString(),
        version: '1.0'
      };

      const dataStr = JSON.stringify(data, null, 2);
      const dataBlob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(dataBlob);
      
      const link = document.createElement('a');
      link.href = url;
      link.download = `lestertask-backup-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      toast({
        title: "Data Exported",
        description: "Your data has been successfully exported to a JSON file.",
      });
    } catch (error) {
      toast({
        title: "Export Failed",
        description: "There was an error exporting your data.",
        variant: "destructive",
      });
    }
  };

  const importData = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string);
        
        // Validate data structure
        if (!data.projects || !data.tasks || !data.subProjects) {
          throw new Error('Invalid data format');
        }

        // Clear existing data
        clearAllProjects();
        clearAllTasks();
        clearAllSubProjects();

        // Import new data
        data.projects.forEach((project: any) => {
          // Handle date conversion
          project.deadline = new Date(project.deadline);
        });

        data.tasks.forEach((task: any) => {
          if (task.date) {
            task.date = new Date(task.date);
          }
        });

        // Save to localStorage directly to trigger context updates
        localStorage.setItem(STORAGE_KEYS.PROJECTS, JSON.stringify(data.projects));
        localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(data.tasks));
        localStorage.setItem(STORAGE_KEYS.SUB_PROJECTS, JSON.stringify(data.subProjects));

        // Reload the page to refresh all contexts
        window.location.reload();

        toast({
          title: "Data Imported",
          description: "Your data has been successfully imported.",
        });
      } catch (error) {
        toast({
          title: "Import Failed",
          description: "There was an error importing your data. Please check the file format.",
          variant: "destructive",
        });
      }
    };
    reader.readAsText(file);
    
    // Reset the input
    event.target.value = '';
  };

  const clearAllData = () => {
    if (window.confirm('Are you sure you want to clear all data? This action cannot be undone.')) {
      clearAllProjects();
      clearAllTasks();
      clearAllSubProjects();
      clearAllLocalStorage();
      
      toast({
        title: "Data Cleared",
        description: "All your data has been cleared.",
      });
    }
  };

  const getDataStats = () => {
    return {
      projects: projects.length,
      tasks: tasks.length,
      subProjects: subProjects.length,
    };
  };

  const stats = getDataStats();

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Database className="h-5 w-5" />
          Data Management
        </CardTitle>
        <CardDescription>
          Manage your offline data - export, import, or clear your projects and tasks.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Data Statistics */}
        <div className="grid grid-cols-3 gap-4 p-4 bg-muted rounded-lg">
          <div className="text-center">
            <div className="text-2xl font-bold text-primary">{stats.projects}</div>
            <div className="text-sm text-muted-foreground">Projects</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-primary">{stats.tasks}</div>
            <div className="text-sm text-muted-foreground">Tasks</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-primary">{stats.subProjects}</div>
            <div className="text-sm text-muted-foreground">Sub-Projects</div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Button onClick={exportData} variant="outline" className="flex items-center gap-2">
            <Download className="h-4 w-4" />
            Export Data
          </Button>
          
          <div>
            <input
              type="file"
              accept=".json"
              onChange={importData}
              className="hidden"
              id="import-file"
            />
            <Button asChild variant="outline" className="w-full flex items-center gap-2">
              <label htmlFor="import-file" className="cursor-pointer">
                <Upload className="h-4 w-4" />
                Import Data
              </label>
            </Button>
          </div>
          
          <Button onClick={clearAllData} variant="destructive" className="flex items-center gap-2">
            <Trash2 className="h-4 w-4" />
            Clear All Data
          </Button>
        </div>

        {/* Information */}
        <div className="text-sm text-muted-foreground space-y-2">
          <p>
            <strong>Export:</strong> Download your data as a JSON file for backup or transfer.
          </p>
          <p>
            <strong>Import:</strong> Upload a previously exported JSON file to restore your data.
          </p>
          <p>
            <strong>Clear:</strong> Remove all data from local storage. This cannot be undone.
          </p>
          <p className="text-green-600 font-medium">
            ✓ All data is stored locally in your browser and persists between sessions.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}