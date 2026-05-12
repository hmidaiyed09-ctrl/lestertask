
'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { CalendarDays, Save, Bot, BrainCircuit, Loader2, Settings } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { dayOfWeekOptions } from '@/lib/types';
import type { TimeBlock } from '@/ai/schemas';
import { parseSchedule } from './actions';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Slider } from '@/components/ui/slider';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';


// Component for the AI Setup Dialog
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

// Component for the calendar view
const CalendarView = ({ schedule, zoom }: { schedule: TimeBlock[], zoom: number }) => {
  const hours = Array.from({ length: 24 }, (_, i) => `${i.toString().padStart(2, '0')}:00`);
  const BASE_HOUR_HEIGHT_REM = 3; // Corresponds to h-12 in tailwind (12 * 0.25rem = 3rem)
  const hourHeight = BASE_HOUR_HEIGHT_REM * zoom;

  const getTypeColor = (type: TimeBlock['type']) => {
    switch (type) {
      case 'work': return 'bg-purple-500/20 text-purple-200 border-purple-400';
      case 'project-work': return 'bg-green-500/20 text-green-200 border-green-400';
      case 'break': return 'bg-yellow-500/20 text-yellow-200 border-yellow-400';
      case 'free': return 'bg-blue-500/10 text-blue-300 border-transparent';
      case 'other': return 'bg-gray-500/20 text-gray-200 border-gray-400';
      default: return 'bg-muted/50';
    }
  }
  
  const parseTimeToMinutes = (time: string) => {
    if (!time || !time.includes(':')) return 0;
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes;
  };

  if (schedule.length === 0) {
    return (
        <div className="text-center py-16 text-muted-foreground">
            <p>Your parsed schedule will appear here after you save your description.</p>
        </div>
    );
  }

  return (
    <div className="relative border rounded-lg bg-card">
      <div className="grid grid-cols-8 min-w-[800px]">
        {/* Time Column */}
        <div className="sticky left-0 top-0 z-20 bg-card/95 backdrop-blur-sm">
            <div className="h-12 border-b border-r flex items-center justify-center font-semibold text-muted-foreground">Time</div>
            {hours.map(hour => (
                <div key={hour} style={{ height: `${hourHeight}rem` }} className="border-b border-r flex items-center justify-center text-xs text-muted-foreground">{hour}</div>
            ))}
        </div>

        {/* Day Columns */}
        {dayOfWeekOptions.map(day => (
          <div key={day} className="col-span-1 border-r">
            <div className="sticky top-0 z-20 bg-card/95 backdrop-blur-sm h-12 border-b flex items-center justify-center font-semibold capitalize">{day}</div>
            <div className="relative">
              {/* Hour grid lines */}
              {hours.map((_, hourIndex) => (
                <div key={`${day}-line-${hourIndex}`} style={{ height: `${hourHeight}rem` }} className="border-b"></div>
              ))}

              {/* Scheduled Blocks */}
              {schedule
                .filter(block => block.day === day)
                .map((block, index) => {
                  const startMinutes = parseTimeToMinutes(block.startTime);
                  const endMinutes = parseTimeToMinutes(block.endTime);
                  const durationMinutes = endMinutes - startMinutes;

                  if (durationMinutes <= 0) return null;

                  const top = (startMinutes / 60) * hourHeight;
                  const height = (durationMinutes / 60) * hourHeight;
                  
                  return (
                    <div
                      key={`${day}-block-${index}`}
                      className={cn(
                        "absolute w-full rounded-md p-1 text-xs leading-tight border overflow-hidden z-10",
                        getTypeColor(block.type)
                      )}
                      style={{
                        top: `${top}rem`,
                        height: `${height}rem`,
                      }}
                    >
                      <Badge variant="secondary" className="text-xs mb-1">{block.type}</Badge>
                      <p className="font-semibold">{block.label || block.type}</p>
                      <p className="opacity-80">{block.startTime} - {block.endTime}</p>
                    </div>
                  );
                })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};


export default function AvailabilityPage() {
  const [scheduleText, setScheduleText] = useState('');
  const [parsedSchedule, setParsedSchedule] = useState<TimeBlock[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();
  const [zoom, setZoom] = useState(1);
  const [isAiConfigured, setIsAiConfigured] = useState(false);
  const [isSetupDialogOpen, setIsSetupDialogOpen] = useState(false);

  useEffect(() => {
    const key = localStorage.getItem('googleApiKey');
    if (key) {
      setIsAiConfigured(true);
    } else {
      setIsAiConfigured(false);
    }
    
    const savedText = localStorage.getItem('userAvailabilitySchedule');
    if (savedText) setScheduleText(savedText);

    const savedParsed = localStorage.getItem('userParsedAvailability');
    if (savedParsed) {
        try {
            setParsedSchedule(JSON.parse(savedParsed));
        } catch (e) {
            console.error("Failed to parse saved schedule", e);
            localStorage.removeItem('userParsedAvailability');
        }
    }
  }, []);

  const handleSaveSetup = (name: string, key: string) => {
    localStorage.setItem('chatbotName', name);
    localStorage.setItem('googleApiKey', key);
    setIsAiConfigured(true);
    setIsSetupDialogOpen(false);
    toast({
        title: 'AI Setup Complete',
        description: 'You can now use the Availability feature.',
    });
  };

  const handleSaveAndParse = async () => {
    setIsLoading(true);
    setError(null);
    localStorage.setItem('userAvailabilitySchedule', scheduleText);
    
    const apiKey = localStorage.getItem('googleApiKey');
    if (!apiKey) {
      toast({ variant: 'destructive', title: 'AI Not Configured', description: 'Please set your Google AI API Key in the AI section.' });
      setIsLoading(false);
      return;
    }

    const result = await parseSchedule({ scheduleDescription: scheduleText }, apiKey);

    if (result.success && result.data) {
        setParsedSchedule(result.data);
        localStorage.setItem('userParsedAvailability', JSON.stringify(result.data));
        toast({
            title: 'Schedule Parsed',
            description: 'Your schedule has been parsed and the calendar view is updated.',
        });
    } else {
        setError(result.error || 'An unexpected error occurred while parsing.');
        toast({
            variant: 'destructive',
            title: 'Parsing Failed',
            description: result.error || 'The AI could not understand the schedule. Please try rephrasing it.',
        });
    }

    setIsLoading(false);
  };
  
  if (!isAiConfigured) {
    return (
        <div className="container mx-auto p-4 md:p-6 h-full flex flex-col items-center justify-center text-center bg-background">
            <BrainCircuit className="h-16 w-16 text-primary mb-4" />
            <h1 className="text-2xl font-bold text-foreground mb-2">Unlock Your Smart Calendar</h1>
            <p className="text-muted-foreground mb-3 max-w-lg">
                This page allows our AI to understand your weekly schedule, including work hours, breaks, and free time.
            </p>
            <p className="text-muted-foreground mb-6 max-w-lg">
                By providing your availability, the AI can create project plans that are perfectly tailored to your life. To unlock this feature, you first need to set up your AI assistant.
            </p>
            <Button size="lg" onClick={() => setIsSetupDialogOpen(true)}>
                <Settings className="mr-2 h-5 w-5" />
                Set Up AI Assistant
            </Button>
            <AiSetupDialog open={isSetupDialogOpen} onOpenChange={setIsSetupDialogOpen} onSave={handleSaveSetup} />
        </div>
    );
  }

  return (
    <div className="container mx-auto p-4 md:p-6 h-full flex flex-col bg-background">
      <header className="pb-4 border-b mb-6">
        <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
          <CalendarDays className="text-primary" />
          My Availability
        </h1>
        <p className="text-muted-foreground">
          Describe your schedule and let the AI build a visual calendar for you.
        </p>
      </header>
      
      <Tabs defaultValue="prompt" className="flex-1 flex flex-col">
        <TabsList className="self-start">
            <TabsTrigger value="prompt">
                <Bot className="mr-2 h-4 w-4" />
                Describe Schedule
            </TabsTrigger>
            <TabsTrigger value="calendar">
                <BrainCircuit className="mr-2 h-4 w-4" />
                Calendar View
            </TabsTrigger>
        </TabsList>
        <TabsContent value="prompt" className="flex-1 mt-4">
             <Card className="w-full">
                <CardHeader>
                    <CardTitle>Describe Your Weekly Schedule</CardTitle>
                    <CardDescription>
                    Use natural language. The more detail, the better. For example: "I work Mon-Fri 9am-5pm. I'm free on weekends, but prefer to work on projects in the mornings from 9 to 12. I take a 1-hour lunch break on weekdays at 1pm."
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Textarea
                    value={scheduleText}
                    onChange={(e) => setScheduleText(e.target.value)}
                    placeholder="Enter your schedule description here..."
                    rows={8}
                    />
                    {error && (
                        <Alert variant="destructive" className="mt-4">
                            <AlertTitle>Parsing Error</AlertTitle>
                            <AlertDescription>{error}</AlertDescription>
                        </Alert>
                    )}
                </CardContent>
                <CardFooter>
                    <Button onClick={handleSaveAndParse} disabled={isLoading || !scheduleText.trim()}>
                    {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                    {isLoading ? 'Parsing with AI...' : 'Save & Parse Schedule'}
                    </Button>
                </CardFooter>
            </Card>
        </TabsContent>
        <TabsContent value="calendar" className="flex-1 mt-4 flex flex-col">
            <div className="flex items-center gap-4 mb-4 max-w-xs">
              <span className="text-sm font-medium">Scale</span>
              <Slider
                value={[zoom]}
                onValueChange={(value) => setZoom(value[0])}
                min={1}
                max={5}
                step={0.25}
                className="flex-1"
              />
               <span className="text-sm font-mono w-10 text-right">{zoom.toFixed(2)}x</span>
            </div>
            <div className="flex-1 overflow-auto">
              <CalendarView schedule={parsedSchedule} zoom={zoom} />
            </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
