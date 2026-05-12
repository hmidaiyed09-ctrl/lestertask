import { DataManagement } from '@/components/data-management';
import { OfflineStatus } from '@/components/offline-status';
import { AiSettings } from '@/components/ai-settings';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { CheckCircle } from 'lucide-react';

export default function SettingsPage() {
  return (
    <div className="container mx-auto py-8 px-4">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold">Settings</h1>
          <p className="text-muted-foreground">
            Manage your application settings and data
          </p>
          <div className="flex justify-center pt-2">
            <OfflineStatus />
          </div>
        </div>

        <Alert className="border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-950">
          <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400" />
          <AlertTitle className="text-green-800 dark:text-green-200">Offline Mode Enabled</AlertTitle>
          <AlertDescription className="text-green-700 dark:text-green-300">
            Your projects and tasks are now automatically saved to your browser's local storage. 
            They will persist even when you close and reopen the application, and work completely offline.
          </AlertDescription>
        </Alert>
        
        <AiSettings />
        <DataManagement />
      </div>
    </div>
  );
}
