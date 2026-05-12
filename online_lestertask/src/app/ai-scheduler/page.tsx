
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useForm, SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { v4 as uuidv4 } from 'uuid';
import { format, addDays } from 'date-fns';

import { getProjectPlanSuggestion, getQuickAddTaskSuggestion } from './actions';
import { useProjects } from '@/context/ProjectContext';
import { useSubProjects } from '@/context/SubProjectContext';
import { useTasks } from '@/context/TaskContext';
import { getCurrentGeminiModelClient } from '@/lib/ai-utils';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Form, FormControl, FormDescription as FormDescriptionComponent, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Wand2, Loader2, AlertTriangle, Sparkles, Settings, FolderPlus, ArrowLeft, ListPlus, MessageSquare } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import type { GenerateProjectPlanOutput, GenerateProjectPlanInput } from '@/ai/schemas';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

const formSchema = z.object({
  projectName: z.string().min(3, 'Project name must be at least 3 characters.'),
  projectDescription: z.string().min(10, 'Description must be at least 10 characters.'),
});


type FormValues = z.infer<typeof formSchema>;

function AiSetupDialog({ open, onOpenChange, onSave }: { open: boolean, onOpenChange: (open: boolean) => void, onSave: (name: string, key: string) => void }) {
  const [name, setName] = useState('');
  const [apiKey, setApiKey] = useState('');

  useEffect(() => {
    if (open) {
      const storedName = localStorage.getItem('chatbotName') || 'Project Planner';
      const storedKey = localStorage.getItem('googleApiKey') || '';
      setName(storedName);
      setApiKey(storedKey);
    }
  }, [open]);

  const handleSave = () => {
    if (name.trim() && apiKey.trim()) {
      onSave(name, apiKey);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[625px]">
        <DialogHeader>
          <DialogTitle>Set Up Your AI Assistant</DialogTitle>
          <DialogDescription>
            Give your project planning assistant a name and provide your Google AI API key to get started.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-6 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="chatbot-name" className="text-right">
              Assistant Name
            </Label>
            <Input
              id="chatbot-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Planner Pro"
              className="col-span-3"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="api-key" className="text-right">
              API Key
            </Label>
            <Input
              id="api-key"
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="Enter your Google AI API key"
              className="col-span-3"
            />
          </div>
          <Card className="col-span-4">
            <CardHeader>
              <CardTitle className="text-base">How to get a Google AI API Key</CardTitle>
            </CardHeader>
            <CardContent className="text-sm space-y-2 text-muted-foreground">
              <p>1. Go to <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer" className="text-primary underline">Google AI Studio</a>.</p>
              <p>2. Sign in with your Google account.</p>
              <p>3. Click on the <strong>"Create API key"</strong> button.</p>
              <p>4. Click <strong>"Create API key in new project"</strong>.</p>
              <p>5. Copy the generated API key and paste it into the field above.</p>
            </CardContent>
          </Card>
        </div>
        <DialogFooter>
          <Button onClick={handleSave} disabled={!name.trim() || !apiKey.trim()}>Save and Continue</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function QuickAddDialog({ open, onOpenChange, onTaskCreated }: { open: boolean, onOpenChange: (open: boolean) => void, onTaskCreated: (taskCount: number) => void }) {
    const { addTask } = useTasks();
    const [text, setText] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const { toast } = useToast();

    const handleCreateTask = async () => {
        if (!text.trim()) return;
        setIsLoading(true);
        setError(null);
        const apiKey = localStorage.getItem('googleApiKey');
        if (!apiKey) {
            setError('API Key not found. Please set it up in AI Settings.');
            setIsLoading(false);
            return;
        }

        const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
        const model = getCurrentGeminiModelClient();
        const result = await getQuickAddTaskSuggestion({ naturalLanguageText: text, timezone }, apiKey, model);

        if (result.success && result.data) {
            if (result.data.length === 0) {
                setError("The AI couldn't identify any tasks in your request. Please try rephrasing.");
                toast({
                    variant: 'destructive',
                    title: 'No Tasks Found',
                    description: "Please try rephrasing your request to be more specific.",
                });
                setIsLoading(false);
                return;
            }

            result.data.forEach(data => {
                addTask({
                    id: uuidv4(),
                    title: data.title,
                    description: data.description,
                    priority: data.priority,
                    startTime: data.startTime,
                    endTime: data.endTime,
                    type: 'temporary',
                    date: new Date(`${data.date}T00:00:00`), // Prevent timezone issues
                    completed: false,
                });
            });

            onTaskCreated(result.data.length);
            setText('');
        } else {
            setError(result.error || 'Failed to create tasks.');
            toast({
                variant: 'destructive',
                title: 'Task Creation Failed',
                description: result.error || 'The AI could not understand your request. Please try rephrasing.',
            });
        }
        setIsLoading(false);
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[625px]">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <ListPlus />
                        Quick-Add Tasks
                    </DialogTitle>
                    <DialogDescription>
                        Describe one or more tasks, and let the AI figure out the details. For example: "Call the client tomorrow at 2pm and also prepare the monthly report for next Tuesday".
                    </DialogDescription>
                </DialogHeader>
                <div className="py-4 space-y-4">
                    <Textarea
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        placeholder="e.g., Schedule a dentist appointment for next Tuesday morning and remind me to buy milk on my way home today"
                        rows={4}
                        disabled={isLoading}
                    />
                    {error && (
                        <Alert variant="destructive">
                            <AlertTriangle className="h-4 w-4" />
                            <AlertTitle>Error</AlertTitle>
                            <AlertDescription>{error}</AlertDescription>
                        </Alert>
                    )}
                </div>
                <DialogFooter>
                    <Button variant="ghost" onClick={() => onOpenChange(false)} disabled={isLoading}>Cancel</Button>
                    <Button onClick={handleCreateTask} disabled={isLoading || !text.trim()}>
                        {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
                        Create Tasks
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}


export default function AiProjectPlannerPage() {
  const router = useRouter();
  const { addProject } = useProjects();
  const { addSubProject } = useSubProjects();
  const { addTask } = useTasks();
  
  const [view, setView] = useState<'selection' | 'planner'>('selection');
  const [suggestedPlan, setSuggestedPlan] = useState<GenerateProjectPlanOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const [isSetupDialogOpen, setIsSetupDialogOpen] = useState(false);
  const [isQuickAddDialogOpen, setIsQuickAddDialogOpen] = useState(false);
  const [isAiConfigured, setIsAiConfigured] = useState(false);
  const [chatbotName, setChatbotName] = useState('');
  
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      projectName: '',
      projectDescription: '',
    },
  });

  useEffect(() => {
    const key = localStorage.getItem('googleApiKey');
    const name = localStorage.getItem('chatbotName');
    if (key && name) {
      setIsAiConfigured(true);
      setChatbotName(name);
    } else {
      setIsAiConfigured(false);
    }
  }, []);
  
  const handleSaveSetup = (name: string, key: string) => {
    localStorage.setItem('chatbotName', name);
    localStorage.setItem('googleApiKey', key);
    setChatbotName(name);
    setIsAiConfigured(true);
    setIsSetupDialogOpen(false);
  };

  const onSubmit: SubmitHandler<FormValues> = async (data) => {
    setIsLoading(true);
    setError(null);
    setSuggestedPlan(null);
    
    const apiKey = localStorage.getItem('googleApiKey');
    if (!apiKey) {
        setError('API Key not found. Please set it up again.');
        setIsAiConfigured(false);
        setIsLoading(false);
        return;
    }

    const availabilityDescription = localStorage.getItem('userAvailabilitySchedule');
    const payload: GenerateProjectPlanInput = {
      projectName: data.projectName,
      projectDescription: data.projectDescription,
    };
    if (availabilityDescription) {
      payload.availabilityDescription = availabilityDescription;
    }
    
    const model = getCurrentGeminiModelClient();
    const result = await getProjectPlanSuggestion(payload, apiKey, model);

    if (result.success && result.data) {
      setSuggestedPlan(result.data);
    } else {
      setError(result.error || 'An unexpected error occurred.');
      toast({
        variant: 'destructive',
        title: 'Planning Failed',
        description: result.error || 'Could not generate a project plan. Please check your API key and try again.',
      });
    }
    setIsLoading(false);
  };
  
  const handleCreateProject = () => {
    const projectInput = form.getValues();
    if (!suggestedPlan) return;

    const deadline = addDays(new Date(), suggestedPlan.estimatedDurationInDays);
    
    const newProjectId = uuidv4();
    addProject({
      id: newProjectId,
      name: projectInput.projectName,
      description: projectInput.projectDescription,
      deadline: deadline,
      type: suggestedPlan.projectType,
    });

    let taskDate = new Date(); // Start tasks from today
    suggestedPlan.subProjects.forEach(sp => {
      const newSubProjectId = uuidv4();
      addSubProject({
        id: newSubProjectId,
        name: sp.title,
        projectId: newProjectId,
      });

      sp.tasks.forEach(task => {
        addTask({
          id: uuidv4(),
          title: task.title,
          description: task.title,
          priority: task.priority,
          startTime: task.startTime,
          endTime: task.endTime,
          projectId: newProjectId,
          subProjectId: newSubProjectId,
          type: 'temporary',
          date: taskDate,
          completed: false,
        });
        taskDate = addDays(taskDate, 1); // Stagger tasks by one day
      });
    });

    toast({
      title: "Project Created!",
      description: `${projectInput.projectName} has been added to your dashboard.`,
    });
    setSuggestedPlan(null);
    form.reset();
    router.push('/projects');
  };

  const handleQuickAddTaskCreated = (taskCount: number) => {
    setIsQuickAddDialogOpen(false);
    toast({
        title: `${taskCount} ${taskCount > 1 ? 'Tasks' : 'Task'} Created!`,
        description: "The task(s) have been added to your To-Do list."
    });
    router.push('/');
  };

  if (!isAiConfigured) {
    return (
        <div className="container mx-auto p-4 md:p-6 h-full flex flex-col items-center justify-center text-center bg-background">
            <Wand2 className="h-16 w-16 text-primary mb-4" />
            <h1 className="text-2xl font-bold text-foreground mb-2">AI Not Configured</h1>
            <p className="text-muted-foreground mb-6 max-w-md">To use the AI-powered features, you first need to set up your AI assistant by providing a name and a Google AI API key.</p>
            <Button size="lg" onClick={() => setIsSetupDialogOpen(true)}>
                <Settings className="mr-2 h-5 w-5" />
                Set Up Your AI
            </Button>
            <AiSetupDialog open={isSetupDialogOpen} onOpenChange={setIsSetupDialogOpen} onSave={handleSaveSetup} />
        </div>
    );
  }

  if (view === 'selection') {
    return (
        <div className="container mx-auto p-4 md:p-6 h-full flex flex-col bg-background">
           <header className="pb-4 border-b mb-6 flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-foreground flex items-center gap-2 hover:bg-teal-100 hover:text-teal-700 dark:hover:bg-teal-900/20 dark:hover:text-teal-300 px-2 py-1 rounded-md transition-colors">
                <Wand2 className="text-primary" />
                AI
              </h1>
              <p className="text-muted-foreground">Choose an AI-powered tool to assist you.</p>
            </div>
            <Button variant="outline" size="sm" onClick={() => setIsSetupDialogOpen(true)}>
                <Settings className="mr-2 h-4 w-4" />
                AI Settings
            </Button>
          </header>
          
          <AiSetupDialog open={isSetupDialogOpen} onOpenChange={setIsSetupDialogOpen} onSave={handleSaveSetup} />
          <QuickAddDialog open={isQuickAddDialogOpen} onOpenChange={setIsQuickAddDialogOpen} onTaskCreated={handleQuickAddTaskCreated} />
    
          <div className="flex-1 py-6">
            <h2 className="text-lg font-semibold mb-4">Features</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 items-start">
              <Card 
                  className="flex flex-col justify-between cursor-pointer hover:border-primary hover:-translate-y-1 transition-transform"
                  onClick={() => setView('planner')}
              >
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                      <Sparkles className="text-primary"/>
                      Project Planner
                  </CardTitle>
                  <CardDescription className="pt-2">
                      Describe your project, and let the AI intelligently generate a complete plan — including a smart deadline, structured subprojects, and actionable tasks tailored to your goal.
                  </CardDescription>
                </CardHeader>
                <CardFooter>
                   <span className="text-sm font-semibold text-primary">Get Started &rarr;</span>
                </CardFooter>
              </Card>
              <Card 
                  className="flex flex-col justify-between cursor-pointer hover:border-primary hover:-translate-y-1 transition-transform"
                  onClick={() => setIsQuickAddDialogOpen(true)}
              >
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                      <ListPlus className="text-primary"/>
                      Quick-Add Task
                  </CardTitle>
                  <CardDescription className="pt-2">
                      Tired of forms? Just type what you need to do, like 'call the client tomorrow at 2pm', and let the AI create the task for you instantly.
                  </CardDescription>
                </CardHeader>
                <CardFooter>
                  <span className="text-sm font-semibold text-primary">Get Started &rarr;</span>
                </CardFooter>
              </Card>
              <Card 
                  className="flex flex-col justify-between cursor-pointer hover:border-primary hover:-translate-y-1 transition-transform"
                  onClick={() => router.push('/chatbot')}
              >
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                      <MessageSquare className="text-primary"/>
                      AI Life Coach
                  </CardTitle>
                  <CardDescription className="pt-2">
                      Chat with a friendly AI assistant for personalized advice on productivity, time management, and goal setting.
                  </CardDescription>
                </CardHeader>
                <CardFooter>
                  <span className="text-sm font-semibold text-primary">Start Chatting &rarr;</span>
                </CardFooter>
              </Card>
            </div>
          </div>
        </div>
      )
  }

  return (
    <div className="container mx-auto p-4 md:p-6 h-full flex flex-col bg-background">
       <header className="pb-4 border-b mb-6 flex justify-between items-center">
        <div>
            <Button variant="ghost" size="sm" onClick={() => setView('selection')} className="mb-2 text-muted-foreground">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Features
            </Button>
            <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
                <Sparkles className="text-primary" />
                {chatbotName}
            </h1>
            <p className="text-muted-foreground">Describe your project and let AI create a structured plan for you.</p>
        </div>
        <Button variant="outline" size="sm" onClick={() => setIsSetupDialogOpen(true)}>
            <Settings className="mr-2 h-4 w-4" />
            AI Settings
        </Button>
      </header>
      
      <AiSetupDialog open={isSetupDialogOpen} onOpenChange={setIsSetupDialogOpen} onSave={handleSaveSetup} />

      <div className="grid lg:grid-cols-2 gap-8 flex-1">
        <Card>
          <CardHeader>
            <CardTitle>1. Describe Your Project</CardTitle>
            <CardDescription>Provide the core details of your project idea.</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="projectName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Project Name</FormLabel>
                      <FormControl><Input placeholder="e.g., Launch New Website" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="projectDescription"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Project Description</FormLabel>
                      <FormControl><Textarea placeholder="Describe the main goals and features of your project." {...field} rows={4} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex justify-end pt-4">
                  <Button type="submit" disabled={isLoading} size="lg">
                    {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
                    Generate Project Plan
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
        
        <Card className="flex flex-col">
          <CardHeader>
            <CardTitle>2. Review AI-Generated Plan</CardTitle>
            <CardDescription>Here is the structured plan for your project.</CardDescription>
          </CardHeader>
          <CardContent className="flex-1 overflow-y-auto pt-4">
            {isLoading && (
              <div className="h-full flex flex-col items-center justify-center gap-4 text-muted-foreground">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
                <p className="font-medium">Generating your project plan...</p>
                <p className="text-sm text-center">AI is analyzing your idea and building a structure.</p>
              </div>
            )}
            {error && !isLoading && (
              <div className="h-full flex flex-col items-center justify-center gap-4 text-destructive">
                <AlertTriangle className="h-12 w-12" />
                <p className="font-medium">Planning Error</p>
                <p className="text-sm text-center max-w-sm">{error}</p>
              </div>
            )}
            {suggestedPlan && !isLoading && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-4 text-center">
                    <Card>
                        <CardHeader className="p-4">
                            <CardTitle className="text-sm font-medium text-muted-foreground">Est. Duration</CardTitle>
                        </CardHeader>
                        <CardContent className="p-4 pt-0">
                            <p className="text-2xl font-bold">{suggestedPlan.estimatedDurationInDays} Days</p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="p-4">
                            <CardTitle className="text-sm font-medium text-muted-foreground">Suggested Type</CardTitle>
                        </CardHeader>
                        <CardContent className="p-4 pt-0">
                            <p className="text-2xl font-bold">{suggestedPlan.projectType}</p>
                        </CardContent>
                    </Card>
                </div>
                <div>
                  <h3 className="font-semibold text-lg text-primary">AI Summary & Strategy</h3>
                  <p className="text-foreground/80 italic mt-2">{suggestedPlan.aiSummary}</p>
                </div>
                <div className="space-y-4">
                  {suggestedPlan.subProjects.map((sp, index) => (
                    <div key={index} className="p-4 border rounded-2xl bg-card">
                        <h4 className="font-semibold">{sp.title}</h4>
                        <ul className="mt-2 space-y-2 list-disc list-inside text-sm text-muted-foreground">
                            {sp.tasks.map((task, taskIndex) => (
                                <li key={taskIndex}>
                                    {task.title} <span className="text-primary/80">({task.startTime} - {task.endTime})</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                  ))}
                </div>
                <div className="flex justify-end pt-4 border-t">
                    <Button onClick={handleCreateProject} size="lg">
                        <FolderPlus className="mr-2 h-4 w-4" />
                        Create this Project
                    </Button>
                </div>
              </div>
            )}
            {!suggestedPlan && !isLoading && !error && (
              <div className="h-full flex flex-col items-center justify-center text-center text-muted-foreground">
                <p>Your generated project plan will appear here.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
