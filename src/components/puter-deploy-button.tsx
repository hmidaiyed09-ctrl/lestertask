'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle,
  DialogTrigger 
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Cloud, 
  Rocket, 
  ExternalLink, 
  Copy, 
  Loader2, 
  CheckCircle, 
  AlertCircle 
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { puterHostingService } from '@/lib/puterHosting';
import { generateProjectPortfolio, sanitizeSubdomain } from '@/lib/puterUtils';
import type { Project, Task } from '@/lib/types';

interface PuterDeployButtonProps {
  project: Project;
  tasks: Task[];
  variant?: 'default' | 'outline' | 'secondary' | 'ghost' | 'link' | 'destructive';
  size?: 'default' | 'sm' | 'lg' | 'icon';
  className?: string;
  onClick?: (e: React.MouseEvent) => void;
}

export function PuterDeployButton({ project, tasks, variant = 'outline', size = 'sm', className, onClick }: PuterDeployButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [deployed, setDeployed] = useState(false);
  const [deploymentUrl, setDeploymentUrl] = useState('');
  const [customSubdomain, setCustomSubdomain] = useState('');
  const { toast } = useToast();

  const handleDeploy = async () => {
    setLoading(true);
    try {
      // Convert project and tasks data for deployment
      const projectData = {
        name: project.name,
        description: project.description,
        deadline: project.deadline,
        tasks: tasks
          .filter(t => t.projectId === project.id)
          .map(t => ({
            title: t.title,
            description: t.description,
            completed: t.type === 'temporary' ? t.completed : false
          }))
      };

      const siteFiles = generateProjectPortfolio(projectData);
      const siteName = sanitizeSubdomain(project.name) + '-portfolio';
      
      const deployment = await puterHostingService.deployCustomSite(
        siteFiles,
        siteName,
        customSubdomain || undefined
      );

      setDeploymentUrl(deployment.url);
      setDeployed(true);
      
      toast({
        title: "Portfolio Deployed!",
        description: `${project.name} portfolio is now live`,
      });
    } catch (error) {
      toast({
        title: "Deployment Failed",
        description: error instanceof Error ? error.message : "Unknown error occurred",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast({
        title: "Copied!",
        description: "URL copied to clipboard",
      });
    } catch (error) {
      toast({
        title: "Copy Failed",
        description: "Failed to copy URL to clipboard",
        variant: "destructive"
      });
    }
  };

  const generateRandomSubdomain = async () => {
    try {
      const subdomain = await puterHostingService.generateSubdomain();
      setCustomSubdomain(subdomain);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to generate subdomain. Please try again.",
        variant: "destructive"
      });
    }
  };

  const resetDialog = () => {
    setDeployed(false);
    setDeploymentUrl('');
    setCustomSubdomain('');
    setLoading(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => {
      setIsOpen(open);
      if (!open) {
        resetDialog();
      }
    }}>
      <DialogTrigger asChild>
        <Button 
          variant={variant} 
          size={size} 
          className={className}
          onClick={(e) => {
            e.stopPropagation();
            onClick?.(e);
          }}
        >
          <Cloud className="w-4 h-4 mr-1" />
          Deploy
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Cloud className="w-5 h-5 text-blue-500" />
            Deploy Project Portfolio
          </DialogTitle>
          <DialogDescription>
            Create and deploy a beautiful portfolio for "{project.name}" using Puter hosting.
          </DialogDescription>
        </DialogHeader>

        {!deployed ? (
          <div className="space-y-4">
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                This will create a public portfolio showcasing your project progress, tasks, and details.
              </AlertDescription>
            </Alert>

            <div className="space-y-2">
              <Label htmlFor="subdomain">Custom Subdomain (Optional)</Label>
              <div className="flex gap-2">
                <Input
                  id="subdomain"
                  placeholder="my-project"
                  value={customSubdomain}
                  onChange={(e) => setCustomSubdomain(e.target.value)}
                />
                <Button variant="outline" size="sm" onClick={generateRandomSubdomain}>
                  Random
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                Will be deployed to: {customSubdomain || sanitizeSubdomain(project.name) + '-portfolio'}.puter.site
              </p>
            </div>

            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Badge variant="outline">Free Hosting</Badge>
              <Badge variant="outline">Instant Deploy</Badge>
              <Badge variant="outline">Public Access</Badge>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <Alert className="border-green-500 bg-green-50 dark:bg-green-950">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <AlertDescription className="text-green-800 dark:text-green-200">
                Your project portfolio has been successfully deployed!
              </AlertDescription>
            </Alert>

            <div className="space-y-3">
              <div>
                <Label className="text-sm font-medium">Live URL</Label>
                <div className="flex items-center gap-2 mt-1">
                  <Input 
                    value={deploymentUrl}
                    readOnly
                    className="font-mono text-sm"
                  />
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => copyToClipboard(deploymentUrl)}
                  >
                    <Copy className="w-4 h-4" />
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => window.open(deploymentUrl, '_blank')}
                  >
                    <ExternalLink className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

        <DialogFooter className="flex gap-2">
          {!deployed ? (
            <>
              <Button variant="outline" onClick={() => setIsOpen(false)}>
                Cancel
              </Button>
              <Button 
                onClick={handleDeploy} 
                disabled={loading}
                className="flex items-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Deploying...
                  </>
                ) : (
                  <>
                    <Rocket className="w-4 h-4" />
                    Deploy Portfolio
                  </>
                )}
              </Button>
            </>
          ) : (
            <Button onClick={() => setIsOpen(false)} className="w-full">
              Done
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}