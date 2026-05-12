'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useProjects } from '@/context/ProjectContext';
import { useTasks } from '@/context/TaskContext';
import { Badge } from '@/components/ui/badge';
import { Plus, Trash2 } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

export default function TestOfflinePage() {
  const { projects, addProject, deleteProjects } = useProjects();
  const { tasks, addTask, deleteTasks } = useTasks();
  const [projectName, setProjectName] = useState('');
  const [taskTitle, setTaskTitle] = useState('');

  const handleAddProject = () => {
    if (projectName.trim()) {
      addProject({
        id: uuidv4(),
        name: projectName,
        description: 'Test project for offline functionality',
        deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
        type: 'Other'
      });
      setProjectName('');
    }
  };

  const handleAddTask = () => {
    if (taskTitle.trim()) {
      addTask({
        id: uuidv4(),
        title: taskTitle,
        description: 'Test task for offline functionality',
        priority: 'medium',
        startTime: '09:00',
        endTime: '10:00',
        type: 'temporary',
        date: new Date(),
        completed: false
      });
      setTaskTitle('');
    }
  };

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold">Offline Storage Test</h1>
          <p className="text-muted-foreground">
            Test the offline functionality by adding projects and tasks, then refreshing the page
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Projects Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                Projects
                <Badge variant="secondary">{projects.length}</Badge>
              </CardTitle>
              <CardDescription>
                Add test projects to verify localStorage persistence
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Input
                  placeholder="Enter project name"
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleAddProject()}
                />
                <Button onClick={handleAddProject} size="sm">
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {projects.map((project) => (
                  <div key={project.id} className="flex items-center justify-between p-2 border rounded">
                    <div>
                      <div className="font-medium">{project.name}</div>
                      <div className="text-sm text-muted-foreground">{project.type}</div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => deleteProjects([project.id])}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
                {projects.length === 0 && (
                  <p className="text-muted-foreground text-center py-4">No projects yet</p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Tasks Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                Tasks
                <Badge variant="secondary">{tasks.length}</Badge>
              </CardTitle>
              <CardDescription>
                Add test tasks to verify localStorage persistence
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Input
                  placeholder="Enter task title"
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleAddTask()}
                />
                <Button onClick={handleAddTask} size="sm">
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {tasks.map((task) => (
                  <div key={task.id} className="flex items-center justify-between p-2 border rounded">
                    <div>
                      <div className="font-medium">{task.title}</div>
                      <div className="text-sm text-muted-foreground">
                        {task.priority} priority • {task.startTime} - {task.endTime}
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => deleteTasks([task.id])}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
                {tasks.length === 0 && (
                  <p className="text-muted-foreground text-center py-4">No tasks yet</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="bg-blue-50 dark:bg-blue-950 border-blue-200 dark:border-blue-800">
          <CardContent className="pt-6">
            <h3 className="font-semibold text-blue-900 dark:text-blue-100 mb-2">
              🧪 How to Test Offline Functionality:
            </h3>
            <ol className="list-decimal list-inside space-y-1 text-blue-800 dark:text-blue-200 text-sm">
              <li>Add some projects and tasks using the forms above</li>
              <li>Refresh the page (Ctrl+R or F5) - your data should still be there</li>
              <li>Close the browser tab and reopen it - your data should persist</li>
              <li>Turn off your internet connection - the app should still work</li>
              <li>Go to Settings to export/import your data as backup</li>
            </ol>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}