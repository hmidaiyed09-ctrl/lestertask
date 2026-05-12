
'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { MessageSquare, User, Send, Loader2, Settings, AlertTriangle } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { getChatbotResponse } from './actions';
import { cn } from '@/lib/utils';
import type { Message } from '@/ai/schemas';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Textarea } from '@/components/ui/textarea';

type ClientMessage = {
  role: 'user' | 'bot';
  text: string;
};

// Component to format AI responses with proper styling
function FormattedMessage({ text }: { text: string }) {
  return (
    <div className="text-sm whitespace-pre-line">
      {text.split('\n').map((line, lineIndex) => {
        // Handle numbered lists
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
        // Handle bullet points
        if (line.trim().startsWith('- ') || line.trim().startsWith('• ')) {
          return (
            <div key={lineIndex} className="mb-1 pl-4 text-foreground">
              <span className="text-green-600 dark:text-green-400">•</span>
              <span className="ml-2">{line.trim().substring(2)}</span>
            </div>
          );
        }
        // Handle bold text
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
        // Handle Islamic phrases with special styling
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
        // Handle success indicators
        if (line.includes('✅') || line.includes('✓') || line.toLowerCase().includes('created successfully')) {
          return (
            <div key={lineIndex} className="mb-2 text-green-600 dark:text-green-400 font-semibold">
              {line}
            </div>
          );
        }
        // Regular lines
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
  );
}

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
  "What are some tips for beating procrastination?",
  "Help me set a realistic goal for this month.",
  "When am I free this week to start a new hobby?",
  "How can I improve my work-life balance?",
];

export default function ChatbotPage() {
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
    const trimmedName = settings.name.trim();
    const trimmedKey = settings.key.trim();

    localStorage.setItem('chatbotName', trimmedName);
    localStorage.setItem('googleApiKey', trimmedKey);
    localStorage.setItem('userProfileDescription', settings.profile);
    setChatbotName(trimmedName);
    setIsAiConfigured(true);
    setIsSetupDialogOpen(false);
  };

  const sendMessage = useCallback(async (prompt: string) => {
    if (!prompt.trim() || isLoading) return;

    const userMessage: ClientMessage = { role: 'user', text: prompt };

    const previousMessages = messages;
    setMessages(prev => [...prev, userMessage]);

    setIsLoading(true);
    setError(null);

    const apiKey = localStorage.getItem('googleApiKey')?.trim();
    if (!apiKey) {
      setError('API Key not found. Please set it up in AI Settings.');
      setMessages(prev => prev.filter(m => m !== userMessage));
      setIsLoading(false);
      return;
    }

    const availabilityDescription = localStorage.getItem('userAvailabilitySchedule');
    const userProfileDescription = localStorage.getItem('userProfileDescription');
    const userTimezone = localStorage.getItem('userTimezone') || Intl.DateTimeFormat().resolvedOptions().timeZone;

    const history: Message[] = previousMessages.map(msg => ({
      role: msg.role === 'bot' ? 'model' : 'user',
      content: [{ text: msg.text }],
    }));

    // Add timezone context to the user profile description
    const enhancedUserProfile = userProfileDescription
      ? `${userProfileDescription}\n\nUser's timezone: ${userTimezone}`
      : `User's timezone: ${userTimezone}`;

    const result = await getChatbotResponse(
      {
        prompt: prompt,
        history,
        availabilityDescription: availabilityDescription || undefined,
        userProfileDescription: enhancedUserProfile,
      },
      apiKey
    );

    if (result.success && result.data) {
      const botMessage: ClientMessage = { role: 'bot', text: result.data };
      setMessages(prev => [...prev, botMessage]);
    } else {
      setError(result.error || 'An unexpected error occurred.');
      setMessages(prev => prev.filter(m => m !== userMessage));
    }

    setIsLoading(false);
  }, [isLoading, messages]);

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
        <h1 className="text-2xl font-bold text-foreground mb-2">Your Personal AI Coach</h1>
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
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <MessageSquare className="text-primary" />
            {chatbotName}
          </h1>
          <p className="text-muted-foreground">Your personal life coach. Ask me anything!</p>
        </div>
        <Button variant="outline" size="sm" onClick={() => setIsSetupDialogOpen(true)}>
          <Settings className="mr-2 h-4 w-4" />
          AI Settings
        </Button>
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
                {message.role === 'user' ? (
                  <p className="text-sm">{message.text}</p>
                ) : (
                  <FormattedMessage text={message.text} />
                )}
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
                <Loader2 className="h-5 w-5 animate-spin text-primary" />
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
