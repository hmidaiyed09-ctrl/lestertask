
'use client';

import React from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { format, isSameDay } from 'date-fns';
import { v4 as uuidv4 } from 'uuid';

import { useTasks } from '@/context/TaskContext';
import { useProjects } from '@/context/ProjectContext';
import { useSubProjects } from '@/context/SubProjectContext';
import type { Task, Project, SubProject, PermanentTask, TemporaryTask, DayOfWeek } from '@/lib/types';
import { dayOfWeekOptions } from '@/lib/types';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { MoreHorizontal, PlusCircle, Trash2, ClipboardList } from 'lucide-react';
import { QuickAddBar } from '@/components/quick-add-bar';
import { TimeInput24h } from '@/components/ui/time-input';


// Schemas
const subProjectSchema = z.object({
    id: z.string().optional(),
    name: z.string().min(1, 'Sub-project name cannot be empty.'),
});

const projectSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1, 'Project name is required.'),
  description: z.string().min(1, 'Description is required.'),
  deadline: z.date({ required_error: 'Deadline is required.' }).refine(
    (date) => {
      const today = new Date();
      today.setHours(0, 0, 0, 0); // Set to the start of today
      return date >= today;
    },
    {
      message: 'Deadline must be today or a future date.',
    }
  ),
  type: z.enum(['Academic', 'Personal development', 'Work', 'Sport', 'Other']),
  subProjects: z.array(subProjectSchema).optional(),
});

const taskSchema = z.object({
    id: z.string().optional(),
    title: z.string().min(1, 'Title is required.'),
    description: z.string().min(1, 'Description is required.'),
    priority: z.enum(['high', 'medium', 'low']),
    startTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Invalid time format (HH:mm).'),
    endTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Invalid time format (HH:mm).'),
    
    setReminder: z.boolean().default(false),
    reminderTime: z.string().optional(),
    reminderMessage: z.string().optional(),
    
    taskCategory: z.enum(['individual', 'project']),
    projectId: z.string().optional(),
    subProjectId: z.string().optional(),

    taskType: z.enum(['temporary', 'permanent']),
    dateSelectionType: z.enum(['today', 'custom']).default('today'),
    date: z.date().optional(),
    dayOfWeek: z.array(z.enum(dayOfWeekOptions)).optional(),
  })
  .refine((data) => data.endTime > data.startTime, {
    message: 'End time must be after start time.',
    path: ['endTime'],
  })
  .refine((data) => {
      if (data.taskType === 'temporary') {
        const taskDate = data.dateSelectionType === 'today' ? new Date() : data.date;
        if (!taskDate) return true;

        const today = new Date();
        const isToday =
          taskDate.getDate() === today.getDate() &&
          taskDate.getMonth() === today.getMonth() &&
          taskDate.getFullYear() === today.getFullYear();
        
        if (isToday) {
          const now = new Date();
          const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
          return data.startTime > currentTime;
        }
      }
      return true;
    },
    {
      message: "Start time for today's tasks must be in the future.",
      path: ['startTime'],
    }
  )
  .refine(
    (data) => {
      if (data.setReminder && data.reminderTime) {
        return (
          data.reminderTime >= data.startTime && data.reminderTime <= data.endTime
        );
      }
      return true;
    },
    {
      message: 'Reminder must be between start and end time.',
      path: ['reminderTime'],
    }
  )
  .refine(data => data.taskCategory === 'individual' || (data.taskCategory === 'project' && !!data.projectId), {
    message: "A project must be selected for project tasks.",
    path: ["projectId"],
  })
  .refine(data => {
    if (data.taskType === 'temporary' && data.dateSelectionType === 'custom') return !!data.date;
    return true;
  }, { message: "Date is required for custom selection.", path: ["date"] })
  .refine(data => {
    if (data.taskType === 'permanent') return !!data.dayOfWeek && data.dayOfWeek.length > 0;
    return true;
  }, { message: "At least one day of the week is required for permanent tasks.", path: ["dayOfWeek"] })
  .refine(data => {
    if (data.setReminder) return !!data.reminderTime && data.reminderTime.trim() !== '';
    return true;
  }, { message: "Reminder time is required.", path: ["reminderTime"] });


export default function TaskManagementPage() {
  const { tasks, addTask, updateTask, deleteTasks } = useTasks();
  const { projects, addProject, updateProject, deleteProjects } = useProjects();
  const { subProjects, addSubProject, updateSubProject, deleteSubProjects } = useSubProjects();
  const { toast } = useToast();

  const [activeTab, setActiveTab] = React.useState('tasks');
  
  const [isTaskDialogOpen, setIsTaskDialogOpen] = React.useState(false);
  const [isProjectDialogOpen, setIsProjectDialogOpen] = React.useState(false);
  
  const [editingTask, setEditingTask] = React.useState<Task | null>(null);
  const [editingProject, setEditingProject] = React.useState<Project | null>(null);

  const projectForm = useForm<z.infer<typeof projectSchema>>({ resolver: zodResolver(projectSchema), defaultValues: { name: '', description: '', type: 'Other', subProjects: [] } });
  const taskForm = useForm<z.infer<typeof taskSchema>>({ resolver: zodResolver(taskSchema) });
  
  const { fields: subProjectFields, append: appendSubProject, remove: removeSubProject } = useFieldArray({
    control: projectForm.control,
    name: "subProjects"
  });

  const taskCategory = taskForm.watch('taskCategory');
  const selectedProjectIdForTask = taskForm.watch('projectId');
  const taskType = taskForm.watch('taskType');
  const setReminder = taskForm.watch('setReminder');
  const dateSelectionType = taskForm.watch('dateSelectionType');

  // Cascade deletes
  const handleDeleteSubProjectsWithCascade = (subProjectIds: string[]) => {
    const tasksToDelete = tasks.filter(t => subProjectIds.includes(t.subProjectId || '')).map(t => t.id);
    deleteSubProjects(subProjectIds);
    deleteTasks(tasksToDelete);
  };
  
  const handleDeleteProjectsWithCascade = (projectIds: string[]) => {
    const subProjectsToDelete = subProjects.filter(sp => projectIds.includes(sp.projectId)).map(sp => sp.id);
    handleDeleteSubProjectsWithCascade(subProjectsToDelete);
    const tasksOfProjects = tasks.filter(t => projectIds.includes(t.projectId || '') && !t.subProjectId).map(t => t.id);
    deleteTasks(tasksOfProjects);
    deleteProjects(projectIds);
    toast({ title: 'Projects Deleted', description: `${projectIds.length} project(s) and their sub-projects/tasks have been deleted.` });
  };


  // Project Handlers
  const handleProjectSubmit = (values: z.infer<typeof projectSchema>) => {
    if (editingProject) {
        const projectId = editingProject.id;
        updateProject({ ...editingProject, name: values.name, description: values.description, deadline: values.deadline, type: values.type });

        const submittedSubProjects = values.subProjects || [];
        const existingSubProjects = subProjects.filter(sp => sp.projectId === projectId);
        const submittedIds = new Set(submittedSubProjects.map(s => s.id).filter(Boolean));

        const toDeleteIds = existingSubProjects.filter(sp => !submittedIds.has(sp.id)).map(sp => sp.id);
        if (toDeleteIds.length > 0) {
            handleDeleteSubProjectsWithCascade(toDeleteIds);
        }

        submittedSubProjects.forEach(sub => {
            if (sub.id) {
                const original = existingSubProjects.find(sp => sp.id === sub.id);
                if (original && original.name !== sub.name) {
                    updateSubProject({ ...original, name: sub.name });
                }
            } else {
                addSubProject({ id: uuidv4(), name: sub.name, projectId: projectId });
            }
        });
        toast({ title: 'Project Updated' });
    } else {
        const projectId = uuidv4();
        addProject({ id: projectId, name: values.name, description: values.description, deadline: values.deadline, type: values.type });
        (values.subProjects || []).forEach(sub => {
            addSubProject({ id: uuidv4(), name: sub.name, projectId: projectId });
        });
        toast({ title: 'Project Created' });
    }
    setIsProjectDialogOpen(false);
    setEditingProject(null);
  };

  const openNewProjectDialog = () => { 
    setEditingProject(null); 
    projectForm.reset({ name: '', description: '', type: 'Other', deadline: undefined, subProjects: [] }); 
    setIsProjectDialogOpen(true); 
  };

  const openEditProjectDialog = (project: Project) => { 
    setEditingProject(project); 
    const projectSubProjects = subProjects
      .filter(sp => sp.projectId === project.id)
      .map(sp => ({ id: sp.id, name: sp.name }));
    projectForm.reset({ ...project, subProjects: projectSubProjects }); 
    setIsProjectDialogOpen(true); 
  };


  // Task Handlers
  const handleTaskSubmit = (values: z.infer<typeof taskSchema>) => {
    const isProjectTask = values.taskCategory === 'project';
    const baseTask = {
      id: editingTask?.id || uuidv4(),
      title: values.title,
      description: values.description,
      priority: values.priority,
      startTime: values.startTime,
      endTime: values.endTime,
      projectId: isProjectTask ? values.projectId : undefined,
      subProjectId: isProjectTask ? values.subProjectId : undefined,
      ...(values.setReminder && { reminderTime: values.reminderTime, reminderMessage: values.reminderMessage })
    };

    let finalTask: Task;
    if (values.taskType === 'temporary') {
        const dateValue = values.dateSelectionType === 'today' ? new Date() : values.date;
        const taskDate = dateValue instanceof Date ? dateValue : new Date(dateValue || '');
        finalTask = { ...baseTask, type: 'temporary', date: taskDate, completed: editingTask ? (editingTask as TemporaryTask).completed || false : false };
    } else {
        finalTask = { ...baseTask, type: 'permanent', dayOfWeek: values.dayOfWeek as DayOfWeek[] };
    }
    
    if (editingTask) { updateTask(finalTask); toast({ title: 'Task Updated' }); } 
    else { addTask(finalTask); toast({ title: 'Task Created' }); }
    
    setIsTaskDialogOpen(false);
    setEditingTask(null);
  };

  const openNewTaskDialog = () => {
    setEditingTask(null);
    taskForm.reset({ 
      title: '', 
      description: '', 
      priority: 'medium', 
      taskType: 'temporary', 
      startTime: '09:00', 
      endTime: '10:00', 
      date: undefined, 
      dayOfWeek: [], 
      projectId: undefined, 
      subProjectId: undefined, 
      setReminder: false, 
      dateSelectionType: 'today', 
      reminderTime: '', 
      reminderMessage: '', 
      taskCategory: 'individual' 
    });
    setIsTaskDialogOpen(true);
  };

  const openEditTaskDialog = (task: Task) => {
    setEditingTask(task);
    const isTemporary = task.type === 'temporary';
    let taskDate: Date | undefined = undefined;
    let selectionType: 'today' | 'custom' = 'today';

    if (isTemporary) {
        const tempTaskDate = task.date;
        taskDate = tempTaskDate;
        if (!isSameDay(tempTaskDate, new Date())) {
            selectionType = 'custom';
        }
    }

    const defaults = {
        ...task,
        taskCategory: task.projectId ? 'project' : 'individual',
        taskType: task.type,
        setReminder: !!task.reminderTime,
        date: taskDate,
        dateSelectionType: selectionType,
        dayOfWeek: task.type === 'permanent' ? task.dayOfWeek : [],
    };
    taskForm.reset(defaults as any);
    setIsTaskDialogOpen(true);
  };

  const handleDeleteTasks = (taskIds: string[]) => { deleteTasks(taskIds); toast({ title: 'Tasks Deleted' }); };

  const availableSubProjects = subProjects.filter(sp => sp.projectId === selectedProjectIdForTask);

  return (
    <div className="flex flex-col h-full bg-background">
        <Tabs defaultValue="tasks" value={activeTab} onValueChange={setActiveTab} className="flex flex-col flex-1">
            <header className="p-4 border-b space-y-4">
                <div className="flex justify-between items-center">
                    <h1 className="text-2xl font-bold text-foreground flex items-center gap-2 hover:bg-purple-100 hover:text-purple-700 dark:hover:bg-purple-900/20 dark:hover:text-purple-300 px-2 py-1 rounded-md transition-colors">
                        <ClipboardList className="text-primary" />
                        Task & Project Management
                    </h1>
                    <TabsList>
                        <TabsTrigger value="tasks">Tasks</TabsTrigger>
                        <TabsTrigger value="projects">Projects</TabsTrigger>
                    </TabsList>
                </div>
                <QuickAddBar />
            </header>
            
            <TabsContent value="tasks" className="flex-1 overflow-y-auto p-4 md:p-6 mt-0">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-semibold">All Tasks</h2>
                    <div className="flex gap-2">
                        <Button onClick={openNewTaskDialog}><PlusCircle className="mr-2 h-4 w-4" /> Create Task</Button>
                    </div>
                </div>
                <div className="border rounded-2xl bg-card">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="pl-8">Title</TableHead>
                                <TableHead>Type</TableHead>
                                <TableHead>Project</TableHead>
                                <TableHead>Sub-Project</TableHead>
                                <TableHead>Due</TableHead>
                                <TableHead>Priority</TableHead>
                                <TableHead className="w-[50px]">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {tasks.map(task => (
                                <TableRow key={task.id}>
                                    <TableCell className="font-medium pl-8">{task.title}</TableCell>
                                    <TableCell>{task.type}</TableCell>
                                    <TableCell>{task.projectId ? projects.find(p => p.id === task.projectId)?.name : 'N/A'}</TableCell>
                                    <TableCell>{task.subProjectId ? subProjects.find(sp => sp.id === task.subProjectId)?.name : 'N/A'}</TableCell>
                                    <TableCell>{task.type === 'permanent' ? `Repeats every ${task.dayOfWeek.join(', ')}` : format(task.date, 'MMM d, yyyy')}</TableCell>
                                    <TableCell>{task.priority}</TableCell>
                                    <TableCell>
                                        <DropdownMenu><DropdownMenuTrigger asChild><Button variant="ghost" size="icon"><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
                                            <DropdownMenuContent><DropdownMenuItem onClick={() => openEditTaskDialog(task)}>Edit</DropdownMenuItem><DropdownMenuItem className="text-destructive" onClick={() => handleDeleteTasks([task.id])}>Delete</DropdownMenuItem></DropdownMenuContent>
                                        </DropdownMenu>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
            </TabsContent>

            <TabsContent value="projects" className="flex-1 overflow-y-auto p-4 md:p-6 mt-0">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-semibold">All Projects</h2>
                    <div className="flex gap-2">
                        <Button onClick={openNewProjectDialog}><PlusCircle className="mr-2 h-4 w-4" /> Create Project</Button>
                    </div>
                </div>
                <div className="border rounded-2xl bg-card">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="pl-8">Name</TableHead>
                                <TableHead>Type</TableHead>
                                <TableHead>Deadline</TableHead>
                                <TableHead>Task Count</TableHead>
                                <TableHead className="w-[50px]">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {projects.map(project => (
                                <TableRow key={project.id}>
                                    <TableCell className="font-medium pl-8">{project.name}</TableCell>
                                    <TableCell>{project.type}</TableCell>
                                    <TableCell>{format(project.deadline, 'MMM d, yyyy')}</TableCell>
                                    <TableCell>{tasks.filter(t => t.projectId === project.id).length}</TableCell>
                                    <TableCell>
                                        <DropdownMenu><DropdownMenuTrigger asChild><Button variant="ghost" size="icon"><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
                                            <DropdownMenuContent><DropdownMenuItem onClick={() => openEditProjectDialog(project)}>Edit</DropdownMenuItem><DropdownMenuItem className="text-destructive" onClick={() => handleDeleteProjectsWithCascade([project.id])}>Delete</DropdownMenuItem></DropdownMenuContent>
                                        </DropdownMenu>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
            </TabsContent>
            
        </Tabs>

        {/* Dialogs */}
        <Dialog open={isProjectDialogOpen} onOpenChange={setIsProjectDialogOpen}>
            <DialogContent className="max-w-2xl">
                <DialogHeader>
                    <DialogTitle>{editingProject ? 'Edit Project' : 'Create New Project'}</DialogTitle>
                    <DialogDescription>Fill out the details for your project and add any sub-projects.</DialogDescription>
                </DialogHeader>
                <Form {...projectForm}>
                    <form onSubmit={projectForm.handleSubmit(handleProjectSubmit)} className="space-y-4">
                        <div className="space-y-4 pr-2 max-h-[65vh] overflow-y-auto">
                            <FormField control={projectForm.control} name="name" render={({ field }) => (<FormItem><FormLabel>Project Name</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                            <FormField control={projectForm.control} name="description" render={({ field }) => (<FormItem><FormLabel>Description</FormLabel><FormControl><Textarea {...field} /></FormControl><FormMessage /></FormItem>)} />
                            <FormField control={projectForm.control} name="deadline" render={({ field }) => (<FormItem><FormLabel>Deadline</FormLabel><FormControl><Input type="date" value={field.value ? format(field.value, 'yyyy-MM-dd') : ''} onChange={e => field.onChange(e.target.valueAsDate)} /></FormControl><FormMessage /></FormItem>)} />
                            <FormField control={projectForm.control} name="type" render={({ field }) => (<FormItem><FormLabel>Project Type</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Select a type" /></SelectTrigger></FormControl><SelectContent><SelectItem value="Academic">Academic</SelectItem><SelectItem value="Personal development">Personal development</SelectItem><SelectItem value="Work">Work</SelectItem><SelectItem value="Sport">Sport</SelectItem><SelectItem value="Other">Other</SelectItem></SelectContent></Select><FormMessage /></FormItem>)} />
                            
                            <div className="space-y-2 pt-4 border-t">
                                <FormLabel>Sub-Projects</FormLabel>
                                <div className="space-y-2">
                                    {subProjectFields.map((field, index) => (
                                        <div key={field.id} className="flex items-center gap-2">
                                            <FormField
                                                control={projectForm.control}
                                                name={`subProjects.${index}.name`}
                                                render={({ field }) => (
                                                    <FormItem className="flex-1">
                                                        <FormControl>
                                                            <Input {...field} placeholder={`Sub-Project ${index + 1} Name`} />
                                                        </FormControl>
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />
                                            <Button type="button" variant="ghost" size="icon" onClick={() => removeSubProject(index)}><Trash2 className="h-4 w-4" /></Button>
                                        </div>
                                    ))}
                                </div>
                                <Button type="button" variant="outline" size="sm" onClick={() => appendSubProject({ name: '' })}>
                                    <PlusCircle className="mr-2 h-4 w-4"/> Add Sub-Project
                                </Button>
                            </div>
                        </div>
                        <DialogFooter>
                            <Button type="button" variant="ghost" onClick={() => setIsProjectDialogOpen(false)}>Cancel</Button>
                            <Button type="submit">Save Project</Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
        
        <Dialog open={isTaskDialogOpen} onOpenChange={setIsTaskDialogOpen}>
            <DialogContent className="max-w-2xl">
                <DialogHeader>
                    <DialogTitle>{editingTask ? 'Edit Task' : 'Create New Task'}</DialogTitle>
                    <DialogDescription>Fill out the details for your task.</DialogDescription>
                </DialogHeader>
                <Form {...taskForm}>
                    <form onSubmit={taskForm.handleSubmit(handleTaskSubmit)} className="flex flex-col space-y-4">
                        <div className="space-y-4 pr-2 max-h-[65vh] overflow-y-auto">
                            
                            <FormField control={taskForm.control} name="taskCategory" render={({ field }) => (<FormItem className="space-y-2"><FormLabel>Task Category</FormLabel><FormControl><RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex items-center gap-x-4"><FormItem className="flex items-center space-x-2"><FormControl><RadioGroupItem value="individual" id="cat-ind" /></FormControl><Label htmlFor="cat-ind" className="font-normal">Individual Task</Label></FormItem><FormItem className="flex items-center space-x-2"><FormControl><RadioGroupItem value="project" id="cat-proj" /></FormControl><Label htmlFor="cat-proj" className="font-normal">Project Task</Label></FormItem></RadioGroup></FormControl><FormMessage /></FormItem>)} />
                            
                            {taskCategory === 'project' && (
                                <div className="grid grid-cols-2 gap-4">
                                    <FormField control={taskForm.control} name="projectId" render={({ field }) => (<FormItem><FormLabel>Project</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Assign to a project" /></SelectTrigger></FormControl><SelectContent>{projects.map(p => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}</SelectContent></Select><FormMessage /></FormItem>)} />
                                    {availableSubProjects.length > 0 && 
                                        <FormField control={taskForm.control} name="subProjectId" render={({ field }) => (<FormItem><FormLabel>Sub-Project (Optional)</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Assign to a sub-project" /></SelectTrigger></FormControl><SelectContent>{availableSubProjects.map(sp => <SelectItem key={sp.id} value={sp.id}>{sp.name}</SelectItem>)}</SelectContent></Select><FormMessage /></FormItem>)} />
                                    }
                                </div>
                            )}

                            <FormField control={taskForm.control} name="title" render={({ field }) => (<FormItem><FormLabel>Task Title</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                            <FormField control={taskForm.control} name="description" render={({ field }) => (<FormItem><FormLabel>Description</FormLabel><FormControl><Textarea {...field} /></FormControl><FormMessage /></FormItem>)} />
                            
                            <FormField control={taskForm.control} name="priority" render={({ field }) => (<FormItem><FormLabel>Priority</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Select priority" /></SelectTrigger></FormControl><SelectContent><SelectItem value="high">High</SelectItem><SelectItem value="medium">Medium</SelectItem><SelectItem value="low">Low</SelectItem></SelectContent></Select><FormMessage /></FormItem>)} />

                            <FormField control={taskForm.control} name="taskType" render={({ field }) => (<FormItem className="space-y-2"><FormLabel>Task Type</FormLabel><FormControl><RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex items-center gap-x-4 pt-2"><FormItem className="flex items-center space-x-2"><FormControl><RadioGroupItem value="temporary" id="type-temp" /></FormControl><Label htmlFor="type-temp" className="font-normal">Temporary</Label></FormItem><FormItem className="flex items-center space-x-2"><FormControl><RadioGroupItem value="permanent" id="type-perm" /></FormControl><Label htmlFor="type-perm" className="font-normal">Permanent</Label></FormItem></RadioGroup></FormControl><FormMessage /></FormItem>)} />
                            
                            {taskType === 'temporary' ? (
                                <div className="space-y-4 rounded-md border p-4">
                                    <FormField control={taskForm.control} name="dateSelectionType" render={({ field }) => (<FormItem className="space-y-3"><FormLabel>Task Date</FormLabel><FormControl><RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex flex-col space-y-1"><FormItem className="flex items-center space-x-3 space-y-0"><FormControl><RadioGroupItem value="today" /></FormControl><FormLabel className="font-normal">Today</FormLabel></FormItem><FormItem className="flex items-center space-x-3 space-y-0"><FormControl><RadioGroupItem value="custom" /></FormControl><FormLabel className="font-normal">Custom Day</FormLabel></FormItem></RadioGroup></FormControl><FormMessage /></FormItem>)} />
                                    {dateSelectionType === 'custom' && (<FormField control={taskForm.control} name="date" render={({ field }) => (<FormItem><FormControl><Input type="date" value={field.value && field.value instanceof Date ? format(field.value, 'yyyy-MM-dd') : ''} onChange={e => field.onChange(e.target.valueAsDate)} /></FormControl><FormMessage /></FormItem>)} />)}
                                ) : (
                                    <FormField control={taskForm.control} name="dayOfWeek" render={() => (
                                        <FormItem className="space-y-3 rounded-md border p-4">
                                            <FormLabel>Repeats every</FormLabel>
                                            <div className="grid grid-cols-3 sm:grid-cols-4 gap-x-4 gap-y-2">
                                                {dayOfWeekOptions.map((day) => (
                                                    <FormField key={day} control={taskForm.control} name="dayOfWeek" render={({ field }) => (
                                                        <FormItem key={day} className="flex flex-row items-center space-x-2 space-y-0">
                                                            <FormControl>
                                                                <Checkbox checked={field.value?.includes(day)} onCheckedChange={(checked) => { const currentDays = field.value || []; if (checked) { field.onChange([...currentDays, day]); } else { field.onChange(currentDays.filter((value) => value !== day)); } }} />
                                                            </FormControl>
                                                            <FormLabel className="font-normal capitalize">{day}</FormLabel>
                                                        </FormItem>
                                                    )} />
                                                ))}
                                            </div>
                                            <FormMessage />
                                        </FormItem>
                                    )} />
                                )}
    
                                <div className="grid grid-cols-2 gap-4">
                                    <FormField control={taskForm.control} name="startTime" render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Start Time (24-hour)</FormLabel>
                                            <FormControl>
                                                <TimeInput24h
                                                    {...field}
                                                    value={field.value}
                                                    onValueChange={field.onChange}
                                                />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )} />
                                    <FormField control={taskForm.control} name="endTime" render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>End Time (24-hour)</FormLabel>
                                            <FormControl>
                                                <TimeInput24h
                                                    {...field}
                                                    value={field.value}
                                                    onValueChange={field.onChange}
                                                />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )} />
                                </div>
                                
                                <div className="space-y-4">
                                    <FormField control={taskForm.control} name="setReminder" render={({ field }) => (
                                        <FormItem className="flex flex-row items-center space-x-3 space-y-0 rounded-md border p-4">
                                            <FormControl><Checkbox checked={field.value} onCheckedChange={field.onChange} /></FormControl>
                                            <div className="space-y-1 leading-none"><FormLabel>Set a reminder</FormLabel></div>
                                        </FormItem>
                                    )} />
                                    {setReminder && (
                                        <div className="grid grid-cols-2 gap-4 pl-2">
                                            <FormField control={taskForm.control} name="reminderTime" render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Reminder Time (24-hour)</FormLabel>
                                                    <FormControl>
                                                        <TimeInput24h
                                                            {...field}
                                                            value={field.value}
                                                            onValueChange={field.onChange}
                                                        />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )} />
                                            <FormField control={taskForm.control} name="reminderMessage" render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Reminder Message (Optional)</FormLabel>
                                                    <FormControl>
                                                        <Input {...field} placeholder="Time for your task!" />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )} />
                                        </div>
                                    )}
                                </div>
                            </div>
                        <DialogFooter>
                            <Button type="button" variant="ghost" onClick={() => setIsTaskDialogOpen(false)}>Cancel</Button>
                            <Button type="submit">Save Task</Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    </div>
  );
}
