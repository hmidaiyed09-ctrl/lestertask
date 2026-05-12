
'use client';

import Link from 'next/link';
import { useProjects } from '@/context/ProjectContext';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FolderKanban, CalendarIcon, AlertTriangle, Clock, Pencil, BellRing, BookOpen, TrendingUp, Briefcase, Dumbbell, Lightbulb } from 'lucide-react';
import { format, formatDistanceToNow } from 'date-fns';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useTasks } from '@/context/TaskContext';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { Checkbox } from '@/components/ui/checkbox';
import { Progress } from '@/components/ui/progress';
import { PuterDeployButton } from '@/components/puter-deploy-button';
import type { ProjectType } from '@/lib/types';

const priorityOrder = { high: 1, medium: 2, low: 3 };

const projectTypeIcons: Record<ProjectType, React.ElementType> = {
  'Academic': BookOpen,
  'Personal development': TrendingUp,
  'Work': Briefcase,
  'Sport': Dumbbell,
  'Other': Lightbulb,
};

const projectTypeColors: Record<ProjectType, string> = {
    'Academic': 'text-blue-500',
    'Personal development': 'text-orange-500',
    'Work': 'text-purple-500',
    'Sport': 'text-red-500',
    'Other': 'text-gray-500',
};


export default function ProjectsDashboardPage() {
  const { projects } = useProjects();
  const { tasks, toggleTaskCompleted } = useTasks();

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

  const allTasksSorted = [...tasks].sort((a, b) => {
      const aCompleted = a.type === 'temporary' && a.completed;
      const bCompleted = b.type === 'temporary' && b.completed;
      if (aCompleted !== bCompleted) return aCompleted ? 1 : -1;
      
      const priorityComparison = priorityOrder[a.priority] - priorityOrder[b.priority];
      if (priorityComparison !== 0) return priorityComparison;

      return a.startTime.localeCompare(b.startTime);
   });

  return (
    <div className="flex flex-col h-full bg-background">
      <header className="p-4 border-b space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
              <FolderKanban className="text-green-500"/>
              Dashboard
          </h1>
        </div>
      </header>

      <Tabs defaultValue="projects" className="p-4 flex-1 flex flex-col">
        <TabsList className="self-start">
          <TabsTrigger value="projects">Projects Overview</TabsTrigger>
          <TabsTrigger value="tasks">Tasks Overview</TabsTrigger>
        </TabsList>
        
        <TabsContent value="projects" className="flex-1 flex flex-col mt-4">
            <main className="flex-1 overflow-y-auto">
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {projects.map(project => {
                    const projectTasks = tasks.filter(t => t.projectId === project.id);
                    const tempTasks = projectTasks.filter(t => t.type === 'temporary');
                    const completedTasks = tempTasks.filter(t => t.completed).length;
                    const totalTempTasks = tempTasks.length;
                    const progress = totalTempTasks > 0 ? (completedTasks / totalTempTasks) * 100 : 0;
                    const ProjectIcon = projectTypeIcons[project.type];
                    const iconColor = projectTypeColors[project.type];

                    return (
                        <Link key={project.id} href={`/projects/${project.id}`}>
                            <Card className="h-full flex flex-col transition-transform duration-300 ease-in-out hover:-translate-y-1 cursor-pointer">
                                <CardHeader>
                                    <div className="flex justify-between items-start">
                                        <CardTitle>{project.name}</CardTitle>
                                        <div className="flex items-center gap-2">
                                            <PuterDeployButton 
                                                project={project} 
                                                tasks={projectTasks}
                                            />
                                            <div className="p-2 bg-muted rounded-full">
                                               <ProjectIcon className={cn("h-5 w-5", iconColor)} />
                                            </div>
                                        </div>
                                    </div>
                                    <CardDescription>Deadline: {formatDistanceToNow(project.deadline, { addSuffix: true })}</CardDescription>
                                </CardHeader>
                                <CardContent className="flex-1 flex flex-col justify-between">
                                    <p className="text-sm text-muted-foreground flex-1">{project.description}</p>
                                    <div className="mt-4 space-y-2">
                                        <div className="flex justify-between items-center text-xs text-muted-foreground">
                                            <Badge variant="outline">{project.type}</Badge>
                                            <span>{completedTasks} of {totalTempTasks} tasks complete</span>
                                        </div>
                                        <Progress value={progress} className="h-2" />
                                    </div>
                                </CardContent>
                            </Card>
                        </Link>
                    )
                })}
                </div>
                {projects.length === 0 && (
                <div className="text-center py-16 text-muted-foreground">
                    <p>No projects yet. Get started by creating a new project in Task Management.</p>
                </div>
                )}
            </main>
        </TabsContent>

        <TabsContent value="tasks" className="flex-1 flex flex-col mt-4">
            <main className="flex-1 overflow-y-auto">
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {allTasksSorted.map(task => (
                        <Card key={task.id} className={cn('flex flex-col group transition-transform duration-300 ease-in-out hover:-translate-y-1', task.type === 'temporary' && task.completed && 'bg-muted/50 opacity-70')}>
                            <CardHeader>
                                <CardTitle className="flex justify-between items-start">
                                <div className="flex items-center gap-3">
                                    {task.type === 'temporary' ? (
                                        <Checkbox id={task.id} checked={task.completed} onCheckedChange={() => handleToggleTask(task.id)} className="size-5" />
                                    ) : (
                                        <Clock className="size-5 text-muted-foreground mt-0.5" />
                                    )}
                                    <label htmlFor={task.id} className={cn('font-medium text-base leading-tight', task.type === 'temporary' && task.completed && 'line-through text-muted-foreground')}>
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
                {allTasksSorted.length === 0 && (
                    <div className="text-center py-16 text-muted-foreground">
                        <p>No tasks found. Create one in Task Management.</p>
                    </div>
                )}
            </main>
        </TabsContent>
      </Tabs>
    </div>
  );
}
