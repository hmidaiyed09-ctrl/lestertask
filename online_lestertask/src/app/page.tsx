
'use client';

import Link from 'next/link';
import { FolderKanban, ListChecks, Wand2, MessageSquare, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

const features = [
  {
    icon: <FolderKanban className="h-8 w-8 text-primary" />,
    title: 'Project Management',
    description: 'Create long-term projects with nested subtasks and deadlines.',
  },
  {
    icon: <ListChecks className="h-8 w-8 text-primary" />,
    title: 'Daily Task Management',
    description: 'Quickly add and manage your daily tasks to stay on track.',
  },
  {
    icon: <Wand2 className="h-8 w-8 text-primary" />,
    title: 'AI Scheduling',
    description: 'Let our AI suggest an optimal schedule based on your priorities.',
  },
  {
    icon: <MessageSquare className="h-8 w-8 text-primary" />,
    title: 'AI Life Coach',
    description: 'Chat with an AI assistant for advice on productivity and goals.',
  },
];

export default function WelcomePage() {
  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <header className="container mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
        <h1 className="text-xl font-bold text-foreground">LesterTask</h1>
        <Button asChild>
          <Link href="/login">
            Get Started <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center text-center container mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="animate-fade-in-up space-y-4" style={{ animationFillMode: 'backwards' }}>
          <h2 className="text-4xl md:text-6xl font-bold tracking-tight">
            Achieve More, Stress Less
          </h2>
          <p className="max-w-2xl mx-auto text-lg text-muted-foreground">
            LesterTask is a modern task management application designed to help you organize your life, manage projects, and reach your goals with the power of AI.
          </p>
          <Button asChild size="lg" className="mt-6">
            <Link href="/login">
              Start Planning <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>

        <section id="features" className="w-full mt-24 scroll-mt-20">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div
                key={feature.title}
                className="p-8 bg-card rounded-2xl shadow-lg border border-border transform transition-all duration-300 hover:-translate-y-2 hover:shadow-primary/20 animate-fade-in-up"
                style={{ animationDelay: `${index * 150}ms`, animationFillMode: 'backwards' }}
              >
                <div className="flex justify-center mb-4">{feature.icon}</div>
                <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                <p className="text-sm text-muted-foreground">{feature.description}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="container mx-auto px-4 sm:px-6 lg:px-8 py-6 border-t border-border">
        <div className="flex flex-col sm:flex-row justify-between items-center text-center sm:text-left">
          <p className="text-sm text-muted-foreground">
            &copy; {new Date().getFullYear()} LesterTask. All rights reserved.
          </p>
          <div className="flex items-center space-x-4 mt-4 sm:mt-0">
            <Link href="#" className="text-sm text-muted-foreground hover:text-primary">Terms & Conditions</Link>
            <Link href="#" className="text-sm text-muted-foreground hover:text-primary">Privacy Policy</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
