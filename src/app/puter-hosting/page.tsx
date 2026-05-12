'use client';

import { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Cloud, 
  Rocket, 
  Globe, 
  FileCode, 
  FileText, 
  Upload, 
  ExternalLink, 
  Copy, 
  CheckCircle, 
  AlertCircle,
  Loader2,
  Trash2,
  Eye
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { puterHostingService } from '@/lib/puterHosting';
import { PuterDeployment, PuterSiteTemplate, PuterSiteFile } from '@/lib/types';

export default function PuterHostingPage() {
  const [deployments, setDeployments] = useState<PuterDeployment[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<string>('');
  const [siteName, setSiteName] = useState('');
  const [customSubdomain, setCustomSubdomain] = useState('');
  const [customFiles, setCustomFiles] = useState<PuterSiteFile[]>([
    { path: 'index.html', content: '', type: 'file' }
  ]);
  const [templates, setTemplates] = useState<PuterSiteTemplate[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    // Load templates
    setTemplates(puterHostingService.getSiteTemplates());
    
    // Load existing deployments from localStorage
    const saved = localStorage.getItem('puter-deployments');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setDeployments(parsed.map((d: any) => ({
          ...d,
          createdAt: new Date(d.createdAt),
          deployedAt: d.deployedAt ? new Date(d.deployedAt) : undefined
        })));
      } catch (error) {
        console.error('Failed to load deployments:', error);
      }
    }
  }, []);

  const saveDeployments = (newDeployments: PuterDeployment[]) => {
    setDeployments(newDeployments);
    localStorage.setItem('puter-deployments', JSON.stringify(newDeployments));
  };

  const handleTemplateDeployment = async () => {
    if (!selectedTemplate || !siteName) {
      toast({
        title: "Missing Information",
        description: "Please select a template and enter a site name.",
        variant: "destructive"
      });
      return;
    }

    setLoading(true);
    try {
      const deployment = await puterHostingService.deployFromTemplate(
        selectedTemplate, 
        siteName,
        customSubdomain || undefined
      );
      
      const newDeployments = [deployment, ...deployments];
      saveDeployments(newDeployments);
      
      toast({
        title: "Deployment Successful!",
        description: `Your site is now live at ${deployment.url}`,
      });
      
      // Reset form
      setSelectedTemplate('');
      setSiteName('');
      setCustomSubdomain('');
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

  const handleCustomDeployment = async () => {
    if (!siteName || customFiles.length === 0) {
      toast({
        title: "Missing Information",
        description: "Please enter a site name and add at least one file.",
        variant: "destructive"
      });
      return;
    }

    // Validate that we have at least an index.html
    const hasIndex = customFiles.some(f => f.path === 'index.html' && f.content.trim());
    if (!hasIndex) {
      toast({
        title: "Missing index.html",
        description: "Please add content to your index.html file.",
        variant: "destructive"
      });
      return;
    }

    setLoading(true);
    try {
      const deployment = await puterHostingService.deployCustomSite(
        customFiles.filter(f => f.content.trim()),
        siteName,
        customSubdomain || undefined
      );
      
      const newDeployments = [deployment, ...deployments];
      saveDeployments(newDeployments);
      
      toast({
        title: "Deployment Successful!",
        description: `Your custom site is now live at ${deployment.url}`,
      });
      
      // Reset form
      setSiteName('');
      setCustomSubdomain('');
      setCustomFiles([{ path: 'index.html', content: '', type: 'file' }]);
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

  const addCustomFile = () => {
    setCustomFiles([...customFiles, { path: '', content: '', type: 'file' }]);
  };

  const updateCustomFile = (index: number, field: 'path' | 'content', value: string) => {
    const updated = [...customFiles];
    updated[index][field] = value;
    setCustomFiles(updated);
  };

  const removeCustomFile = (index: number) => {
    if (customFiles.length > 1) {
      setCustomFiles(customFiles.filter((_, i) => i !== index));
    }
  };

  const deleteDeployment = (deploymentId: string) => {
    const updated = deployments.filter(d => d.id !== deploymentId);
    saveDeployments(updated);
    toast({
      title: "Deployment Removed",
      description: "Deployment has been removed from your list",
    });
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

  return (
    <div className="flex flex-col h-full bg-background">
      <header className="p-4 border-b space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <Cloud className="text-blue-500"/>
            Puter Hosting
          </h1>
          <Badge variant="secondary" className="flex items-center gap-1">
            <Globe className="w-3 h-3" />
            Free Hosting
          </Badge>
        </div>
        <p className="text-muted-foreground">
          Deploy your websites instantly with Puter's free hosting platform. Choose from templates or upload your own files.
        </p>
      </header>

      <Tabs defaultValue="templates" className="p-4 flex-1 flex flex-col">
        <TabsList className="self-start">
          <TabsTrigger value="templates" className="flex items-center gap-2">
            <FileText className="w-4 h-4" />
            Templates
          </TabsTrigger>
          <TabsTrigger value="custom" className="flex items-center gap-2">
            <FileCode className="w-4 h-4" />
            Custom Deploy
          </TabsTrigger>
          <TabsTrigger value="deployments" className="flex items-center gap-2">
            <Rocket className="w-4 h-4" />
            My Deployments ({deployments.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="templates" className="flex-1 flex flex-col mt-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {templates.map(template => (
              <Card 
                key={template.id} 
                className={`cursor-pointer transition-all duration-200 hover:shadow-lg ${
                  selectedTemplate === template.id ? 'ring-2 ring-blue-500' : ''
                }`}
                onClick={() => setSelectedTemplate(template.id)}
              >
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    {template.name}
                    <Badge variant="outline">{template.category}</Badge>
                  </CardTitle>
                  <CardDescription>{template.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-sm text-muted-foreground">
                    Files included: {template.files.length}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {selectedTemplate && (
            <Card className="mt-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Rocket className="w-5 h-5 text-blue-500" />
                  Deploy Template
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="siteName">Site Name *</Label>
                    <Input
                      id="siteName"
                      placeholder="my-awesome-site"
                      value={siteName}
                      onChange={(e) => setSiteName(e.target.value)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="customSubdomain">Custom Subdomain (Optional)</Label>
                    <div className="flex gap-2">
                      <Input
                        id="customSubdomain"
                        placeholder="my-subdomain"
                        value={customSubdomain}
                        onChange={(e) => setCustomSubdomain(e.target.value)}
                      />
                      <Button variant="outline" size="sm" onClick={generateRandomSubdomain}>
                        Random
                      </Button>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      Will be: {customSubdomain || 'random'}.puter.site
                    </p>
                  </div>
                </div>
              </CardContent>
              <CardFooter>
                <Button 
                  onClick={handleTemplateDeployment} 
                  disabled={loading || !siteName}
                  className="w-full"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Deploying...
                    </>
                  ) : (
                    <>
                      <Rocket className="w-4 h-4 mr-2" />
                      Deploy Template
                    </>
                  )}
                </Button>
              </CardFooter>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="custom" className="flex-1 flex flex-col mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Upload className="w-5 h-5 text-green-500" />
                Custom Deployment
              </CardTitle>
              <CardDescription>
                Upload your own HTML, CSS, and JavaScript files to create a custom website.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="customSiteName">Site Name *</Label>
                  <Input
                    id="customSiteName"
                    placeholder="my-custom-site"
                    value={siteName}
                    onChange={(e) => setSiteName(e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="customCustomSubdomain">Custom Subdomain (Optional)</Label>
                  <div className="flex gap-2">
                    <Input
                      id="customCustomSubdomain"
                      placeholder="my-subdomain"
                      value={customSubdomain}
                      onChange={(e) => setCustomSubdomain(e.target.value)}
                    />
                    <Button variant="outline" size="sm" onClick={generateRandomSubdomain}>
                      Random
                    </Button>
                  </div>
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-medium">Website Files</h3>
                  <Button variant="outline" size="sm" onClick={addCustomFile}>
                    Add File
                  </Button>
                </div>

                {customFiles.map((file, index) => (
                  <Card key={index} className="p-4">
                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        <Input
                          placeholder="file.html"
                          value={file.path}
                          onChange={(e) => updateCustomFile(index, 'path', e.target.value)}
                          className="flex-1"
                        />
                        {customFiles.length > 1 && (
                          <Button 
                            variant="outline" 
                            size="sm" 
                            onClick={() => removeCustomFile(index)}
                            className="text-destructive hover:text-destructive"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        )}
                      </div>
                      <Textarea
                        placeholder={`Enter content for ${file.path || 'this file'}...`}
                        value={file.content}
                        onChange={(e) => updateCustomFile(index, 'content', e.target.value)}
                        className="min-h-[120px] font-mono text-sm"
                      />
                    </div>
                  </Card>
                ))}
              </div>
            </CardContent>
            <CardFooter>
              <Button 
                onClick={handleCustomDeployment} 
                disabled={loading || !siteName}
                className="w-full"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Deploying...
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4 mr-2" />
                    Deploy Custom Site
                  </>
                )}
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>

        <TabsContent value="deployments" className="flex-1 flex flex-col mt-4">
          {deployments.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground">
              <Cloud className="w-16 h-16 mx-auto mb-4 opacity-50" />
              <p className="text-lg mb-2">No deployments yet</p>
              <p>Deploy your first website using templates or custom files.</p>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {deployments.map(deployment => (
                <Card key={deployment.id}>
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <span className="truncate">{deployment.projectId}</span>
                      <Badge 
                        variant={deployment.status === 'deployed' ? 'default' : 
                                deployment.status === 'deploying' ? 'secondary' : 'destructive'}
                        className="flex items-center gap-1"
                      >
                        {deployment.status === 'deployed' && <CheckCircle className="w-3 h-3" />}
                        {deployment.status === 'deploying' && <Loader2 className="w-3 h-3 animate-spin" />}
                        {deployment.status === 'failed' && <AlertCircle className="w-3 h-3" />}
                        {deployment.status}
                      </Badge>
                    </CardTitle>
                    <CardDescription>
                      Deployed {deployment.deployedAt?.toLocaleDateString() || 'In progress'}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {deployment.status === 'deployed' && (
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-sm">
                          <Globe className="w-4 h-4" />
                          <a 
                            href={deployment.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-500 hover:underline truncate flex-1"
                          >
                            {deployment.url}
                          </a>
                        </div>
                        <div className="text-xs text-muted-foreground">
                          Files: {deployment.files.length} • Subdomain: {deployment.subdomain}
                        </div>
                      </div>
                    )}
                    {deployment.status === 'failed' && deployment.errorMessage && (
                      <Alert variant="destructive">
                        <AlertCircle className="h-4 w-4" />
                        <AlertDescription className="text-sm">
                          {deployment.errorMessage}
                        </AlertDescription>
                      </Alert>
                    )}
                  </CardContent>
                  <CardFooter className="flex gap-2">
                    {deployment.status === 'deployed' && (
                      <>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => copyToClipboard(deployment.url)}
                          className="flex-1"
                        >
                          <Copy className="w-4 h-4 mr-1" />
                          Copy URL
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => window.open(deployment.url, '_blank')}
                        >
                          <ExternalLink className="w-4 h-4" />
                        </Button>
                      </>
                    )}
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => deleteDeployment(deployment.id)}
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </CardFooter>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}