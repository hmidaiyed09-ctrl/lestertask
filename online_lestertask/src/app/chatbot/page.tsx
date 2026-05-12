
'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { MessageSquare, User, Send, Loader2, Settings, AlertTriangle, Trash2 } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { getChatbotResponse, parseCreateProjectTask } from './actions';
import { useProjects } from '@/context/ProjectContext';
import { useTasks } from '@/context/TaskContext';
import { cn } from '@/lib/utils';
import type { Message } from '@/ai/schemas';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Textarea } from '@/components/ui/textarea';
import { v4 as uuidv4 } from 'uuid';
import type { DayOfWeek } from '@/lib/types';
import { getCurrentGeminiModelClient } from '@/lib/ai-utils';

type ClientMessage = {
  role: 'user' | 'bot';
  text: string;
};

// Component for the AI Setup Dialog
function AiSetupDialog({ open, onOpenChange, onSave }: { open: boolean, onOpenChange: (open: boolean) => void, onSave: (settings: { name: string, key: string, profile: string }) => void }) {
  const [name, setName] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [profile, setProfile] = useState('');

  useEffect(() => {
    if (open) {
      const storedName = localStorage.getItem('chatbotName') || 'Project Planner';
      const storedKey = localStorage.getItem('googleApiKey') || '';
      const storedProfile = localStorage.getItem('userProfileDescription') || '';
      setName(storedName);
      setApiKey(storedKey);
      setProfile(storedProfile);
    }
  }, [open]);

  const handleSave = () => {
    if (name.trim() && apiKey.trim()) {
      onSave({ name, key: apiKey, profile });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[625px]">
        <DialogHeader>
          <DialogTitle>Set Up Your AI Assistant</DialogTitle>
          <DialogDescription>
            Provide your API key and any personal context you want the AI to remember.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-6 py-4 max-h-[70vh] overflow-y-auto pr-4">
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
          <div className="grid w-full gap-2">
            <Label htmlFor="profile-description">
              About Me
            </Label>
            <Textarea
              id="profile-description"
              value={profile}
              onChange={(e) => setProfile(e.target.value)}
              placeholder="e.g., I'm a university student studying computer science. I want to balance my studies with a personal project."
              className="min-h-[150px]"
            />
          </div>
          <Card>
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

const suggestionPrompts = [
  "Show me my schedule for today and suggest improvements",
  "Help me create a study schedule with tasks",
  "Add a daily exercise task for 30 minutes",
  "What are some tips for beating procrastination?",
];

export default function ChatbotPage() {
  const { addProject } = useProjects();
  const { addTask } = useTasks();
  const [messages, setMessages] = useState<ClientMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isAiConfigured, setIsAiConfigured] = useState(false);
  const [isSetupDialogOpen, setIsSetupDialogOpen] = useState(false);
  const [chatbotName, setChatbotName] = useState('AI Assistant');

  const messagesEndRef = useRef<HTMLDivElement>(null);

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

  useEffect(() => {
    if (!isLoading && messages.length === 0 && isAiConfigured) {
      setMessages([
        { role: 'bot', text: `Hello! I'm ${chatbotName}, your personal life coach. How can I help you today?` }
      ]);
    }
  }, [isLoading, messages.length, isAiConfigured, chatbotName]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSaveSetup = (settings: { name: string, key: string, profile: string }) => {
    localStorage.setItem('chatbotName', settings.name);
    localStorage.setItem('googleApiKey', settings.key);
    localStorage.setItem('userProfileDescription', settings.profile);
    setChatbotName(settings.name);
    setIsAiConfigured(true);
    setIsSetupDialogOpen(false);
  };

  const clearChat = () => {
    setMessages([]);
    setError(null);
    // Re-add the welcome message
    setTimeout(() => {
      setMessages([{ role: 'bot', text: `Hello! I'm your Personnel Coach. How can I help you today?` }]);
    }, 100);
  };
  
  const sendMessage = useCallback(async (prompt: string) => {
    if (!prompt.trim() || isLoading) return;

    const userMessage: ClientMessage = { role: 'user', text: prompt };
    
    const previousMessages = messages;
    setMessages(prev => [...prev, userMessage]);

    setIsLoading(true);
    setError(null);

    const apiKey = localStorage.getItem('googleApiKey');
    if (!apiKey) {
        setError('API Key not found. Please set it up in AI Settings.');
        setMessages(prev => prev.filter(m => m !== userMessage));
        setIsLoading(false);
        return;
    }

    const availabilityDescription = localStorage.getItem('userAvailabilitySchedule');
    const userProfileDescription = localStorage.getItem('userProfileDescription');

    try {
      const model = getCurrentGeminiModelClient();
      // First, check if the user wants to create projects or tasks
      const createResult = await parseCreateProjectTask(
        {
          userMessage: prompt,
          availabilityDescription: availabilityDescription || undefined,
        },
        apiKey,
        model
      );

      let botResponseText = '';
      
      if (createResult.success && createResult.data && createResult.data.action !== 'none') {
        const { action, project, tasks, response } = createResult.data;
        
        // Debug logging to see what AI returned
        console.log('AI Response:', { action, project, tasks: tasks?.length || 0, response });
        
        let projectId: string | undefined;
        
        // Handle project creation
        if ((action === 'create_project' || action === 'create_both') && project) {
          projectId = uuidv4();
          console.log('Creating project with ID:', projectId);
          const newProject = {
            id: projectId,
            name: project.name,
            description: project.description,
            type: project.type,
            deadline: new Date(project.deadline),
          };
          console.log('Adding project:', newProject);
          addProject(newProject);
        }
        
        // Handle task creation with automatic linking to project
        if ((action === 'create_task' || action === 'create_both') && tasks && tasks.length > 0) {
          console.log('Creating tasks. ProjectId:', projectId, 'Action:', action);
          
          for (const task of tasks) {
            // FORCE link tasks to the project when both are created
            const taskProjectId = (action === 'create_both' && projectId) ? projectId : task.projectId;
            
            console.log('Task:', task.title, 'will be linked to projectId:', taskProjectId);
            
            if (task.type === 'temporary' && task.date) {
              const newTask = {
                id: uuidv4(),
                title: task.title,
                description: task.description,
                priority: task.priority,
                startTime: task.startTime,
                endTime: task.endTime,
                type: 'temporary' as const,
                date: new Date(task.date),
                completed: false,
                projectId: taskProjectId,
              };
              console.log('Adding temporary task:', newTask);
              addTask(newTask);
            } else if (task.type === 'permanent' && task.dayOfWeek) {
              const newTask = {
                id: uuidv4(),
                title: task.title,
                description: task.description,
                priority: task.priority,
                startTime: task.startTime,
                endTime: task.endTime,
                type: 'permanent' as const,
                dayOfWeek: task.dayOfWeek,
                projectId: taskProjectId,
              };
              console.log('Adding permanent task:', newTask);
              addTask(newTask);
            }
          }
        } else if (action === 'create_both' && project && (!tasks || tasks.length === 0)) {
          // Fallback: Create default tasks if AI didn't generate any for a project
          console.log('AI did not generate tasks for project, creating default ones');
          const defaultTasks = [
            {
              id: uuidv4(),
              title: `Plan ${project.name}`,
              description: 'Define goals and create a roadmap',
              priority: 'high' as const,
              startTime: '09:00',
              endTime: '10:00',
              type: 'temporary' as const,
              date: new Date(),
              completed: false,
              projectId: projectId,
            },
            {
              id: uuidv4(),
              title: `Research for ${project.name}`,
              description: 'Gather resources and learning materials',
              priority: 'medium' as const,
              startTime: '10:00',
              endTime: '11:30',
              type: 'temporary' as const,
              date: new Date(Date.now() + 86400000), // Tomorrow
              completed: false,
              projectId: projectId,
            },
            {
              id: uuidv4(),
              title: `Daily practice for ${project.name}`,
              description: 'Dedicate time for consistent progress',
              priority: 'medium' as const,
              startTime: '19:00',
              endTime: '20:00',
              type: 'permanent' as const,
              dayOfWeek: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'] as DayOfWeek[],
              projectId: projectId,
            }
          ];
          
          defaultTasks.forEach(task => addTask(task));
        }
        
        botResponseText = response;
      } else {
        // If not creating anything, proceed with normal chatbot response
        const history: Message[] = previousMessages.map(msg => ({
          role: msg.role === 'bot' ? 'model' : 'user',
          content: [{ text: msg.text }],
        }));

        const model = getCurrentGeminiModelClient();
        const chatResult = await getChatbotResponse(
          {
            prompt: prompt,
            history,
            availabilityDescription: availabilityDescription || undefined,
            userProfileDescription: userProfileDescription || undefined,
          },
          apiKey,
          model
        );

        if (chatResult.success && chatResult.data) {
          botResponseText = chatResult.data;
        } else {
          setError(chatResult.error || 'An unexpected error occurred.');
          setMessages(prev => prev.filter(m => m !== userMessage));
          setIsLoading(false);
          return;
        }
      }

      const botMessage: ClientMessage = { role: 'bot', text: botResponseText };
      setMessages(prev => [...prev, botMessage]);
      
    } catch (error) {
      console.error('Error in sendMessage:', error);
      setError('An error occurred while processing your message.');
      setMessages(prev => prev.filter(m => m !== userMessage));
    }

    setIsLoading(false);
  }, [isLoading, messages, addProject, addTask]);
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    const currentInput = input;
    setInput('');
    await sendMessage(currentInput);
  };
  
  if (!isAiConfigured) {
    return (
      <div className="container mx-auto p-4 md:p-6 h-full flex flex-col items-center justify-center text-center bg-background">
        <MessageSquare className="h-16 w-16 text-primary mb-4" />
        <h1 className="text-2xl font-bold text-foreground mb-2">Your Personnel Coach</h1>
        <p className="text-muted-foreground mb-6 max-w-md">To start chatting with your AI assistant, you first need to provide a Google AI API key.</p>
        <Button size="lg" onClick={() => setIsSetupDialogOpen(true)}>
          <Settings className="mr-2 h-5 w-5" />
          Set Up Your AI
        </Button>
        <AiSetupDialog open={isSetupDialogOpen} onOpenChange={setIsSetupDialogOpen} onSave={handleSaveSetup} />
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 md:p-6 h-full flex flex-col bg-background">
      <header className="pb-4 border-b mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2 hover:bg-pink-100 hover:text-pink-700 dark:hover:bg-pink-900/20 dark:hover:text-pink-300 px-2 py-1 rounded-md transition-colors">
            <MessageSquare className="text-primary" />
            Personnel Coach
          </h1>
          <p className="text-muted-foreground">Your personal life coach. Ask me anything!</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={clearChat} disabled={messages.length <= 1}>
            <Trash2 className="mr-2 h-4 w-4" />
            Clear Chat
          </Button>
          <Button variant="outline" size="sm" onClick={() => setIsSetupDialogOpen(true)}>
            <Settings className="mr-2 h-4 w-4" />
            AI Settings
          </Button>
        </div>
      </header>
      <AiSetupDialog open={isSetupDialogOpen} onOpenChange={setIsSetupDialogOpen} onSave={handleSaveSetup} />
      
      <Card className="flex-1 flex flex-col">
        <CardContent className="flex-1 p-6 overflow-y-auto space-y-6">
          {messages.map((message, index) => (
            <div key={index} className={cn('flex items-start gap-4', message.role === 'user' && 'justify-end')}>
              {message.role === 'bot' && (
                <Avatar className="h-9 w-9">
                  <AvatarFallback><MessageSquare /></AvatarFallback>
                </Avatar>
              )}
              <div className={cn(
                'max-w-md p-3 rounded-2xl',
                message.role === 'user' ? 'bg-primary text-primary-foreground rounded-br-none' : 'bg-muted rounded-bl-none'
              )}>
                <div className="text-sm whitespace-pre-line">
                  {message.text.split('\n').map((line, lineIndex) => {
                    // Handle numbered lists - only color the number and title part
                    if (/^\d+\.\s/.test(line.trim())) {
                      const match = line.trim().match(/^(\d+\.\s)(.+?)(:.*)?$/);
                      if (match) {
                        const [, number, title, rest] = match;
                        return (
                          <div key={lineIndex} className="mb-2 pl-2">
                            <span className="text-blue-600 dark:text-blue-400 font-bold">{number}</span>
                            <span className="text-purple-600 dark:text-purple-400 font-semibold">{title}</span>
                            {rest && <span className="text-foreground">{rest}</span>}
                          </div>
                        );
                      }
                      return (
                        <div key={lineIndex} className="mb-2 pl-2">
                          <span className="text-blue-600 dark:text-blue-400 font-bold">{line.trim()}</span>
                        </div>
                      );
                    }
                    // Handle bullet points - keep them mostly normal with subtle accent
                    if (line.trim().startsWith('- ') || line.trim().startsWith('• ')) {
                      return (
                        <div key={lineIndex} className="mb-1 pl-4 text-foreground">
                          <span className="text-green-600 dark:text-green-400">•</span>
                          <span className="ml-2">{line.trim().substring(2)}</span>
                        </div>
                      );
                    }
                    // Handle bold text - only color the bold parts
                    if (line.includes('**')) {
                      const parts = line.split('**');
                      return (
                        <div key={lineIndex} className="mb-2">
                          {parts.map((part, partIndex) => 
                            partIndex % 2 === 1 ? 
                              <strong key={partIndex} className="text-purple-600 dark:text-purple-400">{part}</strong> : 
                              <span key={partIndex} className="text-foreground">{part}</span>
                          )}
                        </div>
                      );
                    }
                    // Handle Islamic phrases with special golden color
                    if (line.includes('Insha\'Allah') || line.includes('Alhamdulillah') || line.includes('Masha\'Allah')) {
                      const islamicPhrases = ['Insha\'Allah', 'Alhamdulillah', 'Masha\'Allah'];
                      let styledLine = line;
                      islamicPhrases.forEach(phrase => {
                        const regex = new RegExp(`(${phrase})`, 'gi');
                        styledLine = styledLine.replace(regex, `<span class="text-amber-600 dark:text-amber-400 font-semibold italic">$1</span>`);
                      });
                      return (
                        <div key={lineIndex} className="mb-2 text-foreground" dangerouslySetInnerHTML={{ __html: styledLine }} />
                      );
                    }
                    // Handle success/completion indicators with green color
                    if (line.includes('✅') || line.includes('✓') || line.toLowerCase().includes('created successfully')) {
                      return (
                        <div key={lineIndex} className="mb-2 text-green-600 dark:text-green-400 font-semibold">
                          {line}
                        </div>
                      );
                    }
                    // Regular lines with default color
                    if (line.trim()) {
                      return (
                        <div key={lineIndex} className="mb-2 text-foreground">
                          {line}
                        </div>
                      );
                    }
                    return <br key={lineIndex} />;
                  })}
                </div>
              </div>
              {message.role === 'user' && (
                <Avatar className="h-9 w-9">
                  <AvatarFallback><User /></AvatarFallback>
                </Avatar>
              )}
            </div>
          ))}

          {messages.length === 1 && !isLoading && (
             <div className="pt-8 text-center animate-in fade-in duration-500">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {suggestionPrompts.map((prompt, index) => (
                        <button
                            key={index}
                            onClick={() => sendMessage(prompt)}
                            disabled={isLoading}
                            className="p-4 text-sm font-medium text-left bg-muted hover:bg-accent hover:text-accent-foreground rounded-2xl transition-colors border text-card-foreground disabled:opacity-50"
                        >
                            {prompt}
                        </button>
                    ))}
                </div>
            </div>
          )}

           {isLoading && (
            <div className="flex items-start gap-4">
              <Avatar className="h-9 w-9">
                <AvatarFallback><MessageSquare /></AvatarFallback>
              </Avatar>
              <div className="bg-muted p-3 rounded-2xl rounded-bl-none">
                <div className="flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin text-primary" />
                  <span className="text-sm text-muted-foreground animate-pulse">
                    Creating your project and tasks...
                  </span>
                </div>
                <div className="flex gap-1 mt-2">
                  <span className="text-lg animate-bounce" style={{ animationDelay: '0ms' }}>🚀</span>
                  <span className="text-lg animate-bounce" style={{ animationDelay: '100ms' }}>📋</span>
                  <span className="text-lg animate-bounce" style={{ animationDelay: '200ms' }}>✨</span>
                </div>
              </div>
            </div>
          )}
          {error && (
            <Alert variant="destructive">
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle>Error</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          <div ref={messagesEndRef} />
        </CardContent>
        <CardFooter className="p-4 border-t">
          <form onSubmit={handleSubmit} className="w-full flex items-center gap-2">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type your message..."
              disabled={isLoading}
              autoComplete="off"
            />
            <Button type="submit" disabled={isLoading || !input.trim()} size="icon">
              <Send />
            </Button>
          </form>
        </CardFooter>
      </Card>
    </div>
  );
}
