
'use client';

import { useParams } from 'next/navigation';
import { useProjects } from '@/context/ProjectContext';
import { useSubProjects } from '@/context/SubProjectContext';
import { useTasks } from '@/context/TaskContext';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { format, formatDistanceToNow } from 'date-fns';
import { cn } from '@/lib/utils';
import { CalendarIcon, AlertTriangle, Clock, BookOpen, TrendingUp, Briefcase, Dumbbell, Lightbulb, CheckCircle2, ChevronsRight } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';
import type { ProjectType, Task, SubProject } from '@/lib/types';
import { Progress } from '@/components/ui/progress';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';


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


export default function ProjectDetailPage() {
  const params = useParams();
  const projectId = params.projectId as string;
  
  const { projects } = useProjects();
  const { subProjects } = useSubProjects();
  const { tasks, toggleTaskCompleted } = useTasks();

  const project = projects.find(p => p.id === projectId);

  if (!project) {
    return (
      <div className="flex items-center justify-center h-full">
        <p>Project not found.</p>
      </div>
    );
  }

  const projectSubProjects = subProjects.filter(sp => sp.projectId === projectId);
  
  const getTasksFor = (subProjectId?: string) => {
    return tasks
      .filter(task => task.projectId === projectId && task.subProjectId === subProjectId)
      .sort((a, b) => {
          const aCompleted = a.type === 'temporary' && a.completed;
          const bCompleted = b.type === 'temporary' && b.completed;
          if (aCompleted !== bCompleted) return aCompleted ? 1 : -1;
          const priorityComparison = priorityOrder[a.priority] - priorityOrder[b.priority];
          if (priorityComparison !== 0) return priorityComparison;
          return a.startTime.localeCompare(b.startTime);
      });
  }

  const generalTasks = getTasksFor(undefined);

  const calculateProgress = (taskList: Task[]) => {
      const tempTasks = taskList.filter(t => t.type === 'temporary');
      if (tempTasks.length === 0) return 0;
      const completed = tempTasks.filter(t => t.completed).length;
      return (completed / tempTasks.length) * 100;
  }
  
  const allProjectTasks = tasks.filter(task => task.projectId === projectId);
  const overallProgress = calculateProgress(allProjectTasks);

  const ProjectIcon = projectTypeIcons[project.type];
  const iconColor = projectTypeColors[project.type];

  const PriorityIcon = ({ priority }: { priority: 'high' | 'medium' | 'low' }) => {
    const priorityConfig = {
      high: { color: 'text-destructive' },
      medium: { color: 'text-yellow-500' },
      low: { color: 'text-green-500' },
    };
    return <AlertTriangle className={cn('h-4 w-4', priorityConfig[priority].color)} />;
  };

  const TaskCard = ({ task }: { task: Task }) => (
    <Card className={cn('flex flex-col group', task.type === 'temporary' && task.completed && 'bg-muted/50 opacity-70')}>
        <CardHeader>
            <CardTitle className="flex justify-between items-start">
              <div className="flex items-center gap-3">
                {task.type === 'temporary' ? (
                    <Checkbox id={task.id} checked={task.completed} onCheckedChange={() => toggleTaskCompleted(task.id)} className="size-5" />
                ) : (
                    <Clock className="size-5 text-muted-foreground mt-0.5" />
                )}
                <label htmlFor={task.id} className={cn('font-medium text-base leading-tight', task.type === 'temporary' && task.completed && 'line-through text-muted-foreground')}>
                    {task.title}
                </label>
              </div>
              <Badge variant={task.type === 'permanent' ? 'secondary' : 'outline'}>{task.type}</Badge>
            </CardTitle>
        </CardHeader>
        <CardContent className="flex-1 flex flex-col justify-between space-y-3">
            <p className="text-sm text-muted-foreground min-h-[40px] flex-1">{task.description}</p>
            <div className="space-y-2 text-sm text-muted-foreground pt-2 border-t">
              <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5"><PriorityIcon priority={task.priority} /><span className='capitalize'>{task.priority}</span></div>
                    <div className="flex items-center gap-1.5"><Clock className="h-4 w-4" /><span className='text-xs'>{task.startTime} - {task.endTime}</span></div>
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
            </div>
        </CardContent>
    </Card>
  );

  return (
    <div className="flex flex-col h-full bg-background">
      <header className="p-4 border-b">
        <div className="flex justify-between items-start gap-4">
            <div>
                <h1 className="text-2xl font-bold text-foreground">{project.name}</h1>
                <p className="text-muted-foreground">{project.description}</p>
                <p className="text-sm text-primary font-medium mt-1">Deadline: {formatDistanceToNow(project.deadline, { addSuffix: true })}</p>
                 {allProjectTasks.length > 0 && (
                   <div className="flex items-center gap-4 mt-3">
                     <Progress value={overallProgress} className="h-2 w-72" />
                     <span className="text-sm text-muted-foreground">{Math.round(overallProgress)}% Complete</span>
                   </div>
                )}
            </div>
            <div className="flex flex-col items-center gap-2 pt-1">
                <div className="p-3 bg-muted rounded-full"><ProjectIcon className={cn("h-6 w-6", iconColor)} /></div>
                <Badge variant="secondary">{project.type}</Badge>
            </div>
        </div>
      </header>
      <main className="flex-1 p-4 md:p-6 overflow-y-auto">
        {allProjectTasks.length > 0 ? (
          <Accordion type="multiple" defaultValue={['general', ...projectSubProjects.map(sp=>sp.id)]} className="w-full space-y-4">
            
            {projectSubProjects.map(subProject => {
              const subProjectTasks = getTasksFor(subProject.id);
              const subProjectProgress = calculateProgress(subProjectTasks);
              return (
                <AccordionItem key={subProject.id} value={subProject.id} className="border rounded-2xl bg-card px-4">
                  <AccordionTrigger className="hover:no-underline">
                    <div className='flex flex-col items-start text-left'>
                        <h2 className="text-lg font-semibold">{subProject.name}</h2>
                        {subProjectTasks.length > 0 && (
                             <div className="flex items-center gap-2 mt-2">
                                <Progress value={subProjectProgress} className="h-1.5 w-48" />
                                <span className="text-xs text-muted-foreground">{Math.round(subProjectProgress)}%</span>
                             </div>
                        )}
                    </div>
                  </AccordionTrigger>
                  <AccordionContent>
                      {subProjectTasks.length > 0 ? (
                        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 py-4">
                            {subProjectTasks.map(task => <TaskCard key={task.id} task={task} />)}
                        </div>
                      ) : (
                        <p className="text-sm text-muted-foreground text-center py-4">No tasks in this sub-project.</p>
                      )}
                  </AccordionContent>
                </AccordionItem>
              )
            })}

            {generalTasks.length > 0 && (
                <AccordionItem value="general" className="border rounded-2xl bg-card px-4">
                    <AccordionTrigger className="hover:no-underline"><h2 className="text-lg font-semibold">General Tasks</h2></AccordionTrigger>
                    <AccordionContent>
                        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 py-4">
                            {generalTasks.map(task => <TaskCard key={task.id} task={task} />)}
                        </div>
                    </AccordionContent>
                </AccordionItem>
            )}

          </Accordion>
        ) : (
          <div className="text-center py-16 text-muted-foreground">
              <CheckCircle2 className="mx-auto h-12 w-12" />
              <h3 className="mt-4 text-lg font-medium">No Tasks in this Project</h3>
              <p className="mt-1 text-sm">Create tasks for this project in the Task Management page.</p>
          </div>
        )}
      </main>
    </div>
  );
}
