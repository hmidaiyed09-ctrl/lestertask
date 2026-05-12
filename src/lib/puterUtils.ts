// Puter Hosting Utilities
// Helper functions for Puter hosting integration

import { PuterSiteFile } from './types';

/**
 * Convert a file to a PuterSiteFile format
 */
export function fileToSiteFile(file: File): Promise<PuterSiteFile> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      resolve({
        path: file.name,
        content,
        type: 'file'
      });
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsText(file);
  });
}

/**
 * Convert multiple files to PuterSiteFile format
 */
export async function filesToSiteFiles(files: FileList | File[]): Promise<PuterSiteFile[]> {
  const fileArray = Array.from(files);
  const siteFiles = await Promise.all(
    fileArray.map(file => fileToSiteFile(file))
  );
  return siteFiles;
}

/**
 * Validate site files for deployment
 */
export function validateSiteFiles(files: PuterSiteFile[]): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];
  
  // Check if we have at least one file
  if (files.length === 0) {
    errors.push('At least one file is required');
  }
  
  // Check if we have an index.html
  const hasIndex = files.some(f => f.path.toLowerCase() === 'index.html');
  if (!hasIndex) {
    errors.push('An index.html file is required');
  }
  
  // Check for empty files
  const emptyFiles = files.filter(f => !f.content.trim());
  if (emptyFiles.length > 0) {
    errors.push(`Empty files found: ${emptyFiles.map(f => f.path).join(', ')}`);
  }
  
  // Check for invalid file paths
  const invalidPaths = files.filter(f => !f.path || f.path.includes('..') || f.path.startsWith('/'));
  if (invalidPaths.length > 0) {
    errors.push('Invalid file paths detected (cannot contain ".." or start with "/")');
  }
  
  // Check for duplicate paths
  const paths = files.map(f => f.path);
  const duplicates = paths.filter((path, index) => paths.indexOf(path) !== index);
  if (duplicates.length > 0) {
    errors.push(`Duplicate file paths: ${[...new Set(duplicates)].join(', ')}`);
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
}

/**
 * Generate a simple HTML template with given content
 */
export function generateHTMLTemplate(title: string, content: string, styles?: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${title}</title>
    ${styles ? `<style>${styles}</style>` : `
    <style>
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            margin: 0;
            padding: 2rem;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            min-height: 100vh;
        }
        .container {
            max-width: 800px;
            margin: 0 auto;
            background: rgba(255,255,255,0.1);
            border-radius: 15px;
            padding: 2rem;
            backdrop-filter: blur(10px);
        }
        h1 {
            text-align: center;
            margin-bottom: 2rem;
            text-shadow: 2px 2px 4px rgba(0,0,0,0.3);
        }
        .content {
            line-height: 1.6;
        }
        .footer {
            text-align: center;
            margin-top: 2rem;
            opacity: 0.8;
            font-size: 0.9rem;
        }
    </style>
    `}
</head>
<body>
    <div class="container">
        <h1>${title}</h1>
        <div class="content">
            ${content}
        </div>
        <div class="footer">
            <p>Powered by Puter Hosting • Built with LesterTask</p>
        </div>
    </div>
</body>
</html>`;
}

/**
 * Generate a project portfolio page from project data
 */
export function generateProjectPortfolio(projectData: {
  name: string;
  description: string;
  tasks: Array<{ title: string; description: string; completed: boolean }>;
  deadline: Date;
}): PuterSiteFile[] {
  const completedTasks = projectData.tasks.filter(t => t.completed).length;
  const totalTasks = projectData.tasks.length;
  const progress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
  
  const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${projectData.name} - Project Portfolio</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            min-height: 100vh;
            padding: 2rem;
        }
        .container {
            max-width: 1000px;
            margin: 0 auto;
        }
        .header {
            text-align: center;
            margin-bottom: 3rem;
        }
        .header h1 {
            font-size: 3rem;
            margin-bottom: 1rem;
            text-shadow: 2px 2px 4px rgba(0,0,0,0.3);
        }
        .header p {
            font-size: 1.2rem;
            opacity: 0.9;
            margin-bottom: 2rem;
        }
        .stats {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 1rem;
            margin-bottom: 3rem;
        }
        .stat-card {
            background: rgba(255,255,255,0.1);
            border-radius: 15px;
            padding: 1.5rem;
            text-align: center;
            backdrop-filter: blur(10px);
        }
        .stat-number {
            font-size: 2.5rem;
            font-weight: bold;
            margin-bottom: 0.5rem;
        }
        .stat-label {
            opacity: 0.8;
        }
        .progress-bar {
            width: 100%;
            height: 10px;
            background: rgba(255,255,255,0.2);
            border-radius: 5px;
            overflow: hidden;
            margin: 1rem 0;
        }
        .progress-fill {
            height: 100%;
            background: linear-gradient(90deg, #48dbfb, #0abde3);
            width: ${progress}%;
            transition: width 0.3s ease;
        }
        .tasks-section {
            background: rgba(255,255,255,0.1);
            border-radius: 15px;
            padding: 2rem;
            backdrop-filter: blur(10px);
        }
        .tasks-grid {
            display: grid;
            gap: 1rem;
            margin-top: 1.5rem;
        }
        .task-item {
            background: rgba(255,255,255,0.1);
            border-radius: 10px;
            padding: 1rem;
            border-left: 4px solid ${progress > 75 ? '#00d2d3' : progress > 50 ? '#feca57' : '#ff6b6b'};
        }
        .task-item.completed {
            opacity: 0.7;
            text-decoration: line-through;
        }
        .task-title {
            font-weight: bold;
            margin-bottom: 0.5rem;
        }
        .task-description {
            opacity: 0.8;
            font-size: 0.9rem;
        }
        .deadline-info {
            text-align: center;
            margin-top: 2rem;
            padding: 1rem;
            background: rgba(255,255,255,0.1);
            border-radius: 10px;
        }
        .footer {
            text-align: center;
            margin-top: 3rem;
            opacity: 0.7;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>${projectData.name}</h1>
            <p>${projectData.description}</p>
            <div class="progress-bar">
                <div class="progress-fill"></div>
            </div>
            <p>${progress}% Complete</p>
        </div>
        
        <div class="stats">
            <div class="stat-card">
                <div class="stat-number">${totalTasks}</div>
                <div class="stat-label">Total Tasks</div>
            </div>
            <div class="stat-card">
                <div class="stat-number">${completedTasks}</div>
                <div class="stat-label">Completed</div>
            </div>
            <div class="stat-card">
                <div class="stat-number">${totalTasks - completedTasks}</div>
                <div class="stat-label">Remaining</div>
            </div>
            <div class="stat-card">
                <div class="stat-number">${progress}%</div>
                <div class="stat-label">Progress</div>
            </div>
        </div>
        
        <div class="tasks-section">
            <h2>Project Tasks</h2>
            <div class="tasks-grid">
                ${projectData.tasks.map(task => `
                    <div class="task-item ${task.completed ? 'completed' : ''}">
                        <div class="task-title">${task.title}</div>
                        <div class="task-description">${task.description}</div>
                    </div>
                `).join('')}
            </div>
        </div>
        
        <div class="deadline-info">
            <h3>Project Deadline</h3>
            <p>${projectData.deadline.toLocaleDateString('en-US', { 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            })}</p>
        </div>
        
        <div class="footer">
            <p>Generated with LesterTask • Hosted on Puter</p>
        </div>
    </div>
</body>
</html>`;

  return [
    {
      path: 'index.html',
      content: htmlContent,
      type: 'file'
    }
  ];
}

/**
 * Generate a task dashboard page
 */
export function generateTaskDashboard(tasksData: {
  tasks: Array<{
    title: string;
    description: string;
    priority: 'high' | 'medium' | 'low';
    completed: boolean;
    type: 'permanent' | 'temporary';
  }>;
}): PuterSiteFile[] {
  const { tasks } = tasksData;
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.completed).length;
  const highPriorityTasks = tasks.filter(t => t.priority === 'high').length;
  const pendingTasks = totalTasks - completedTasks;

  const htmlContent = generateHTMLTemplate(
    'Task Dashboard',
    `
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem; margin-bottom: 2rem;">
        <div style="background: rgba(255,255,255,0.1); padding: 1.5rem; border-radius: 10px; text-align: center;">
            <div style="font-size: 2rem; font-weight: bold; margin-bottom: 0.5rem;">${totalTasks}</div>
            <div>Total Tasks</div>
        </div>
        <div style="background: rgba(255,255,255,0.1); padding: 1.5rem; border-radius: 10px; text-align: center;">
            <div style="font-size: 2rem; font-weight: bold; margin-bottom: 0.5rem; color: #48dbfb;">${completedTasks}</div>
            <div>Completed</div>
        </div>
        <div style="background: rgba(255,255,255,0.1); padding: 1.5rem; border-radius: 10px; text-align: center;">
            <div style="font-size: 2rem; font-weight: bold; margin-bottom: 0.5rem; color: #feca57;">${pendingTasks}</div>
            <div>Pending</div>
        </div>
        <div style="background: rgba(255,255,255,0.1); padding: 1.5rem; border-radius: 10px; text-align: center;">
            <div style="font-size: 2rem; font-weight: bold; margin-bottom: 0.5rem; color: #ff6b6b;">${highPriorityTasks}</div>
            <div>High Priority</div>
        </div>
    </div>
    
    <h2 style="margin-bottom: 1rem;">Recent Tasks</h2>
    <div style="display: grid; gap: 1rem;">
        ${tasks.slice(0, 10).map(task => `
            <div style="background: rgba(255,255,255,0.1); padding: 1rem; border-radius: 8px; border-left: 4px solid ${
              task.priority === 'high' ? '#ff6b6b' : 
              task.priority === 'medium' ? '#feca57' : '#48dbfb'
            }; ${task.completed ? 'opacity: 0.7; text-decoration: line-through;' : ''}">
                <div style="font-weight: bold; margin-bottom: 0.5rem;">${task.title}</div>
                <div style="opacity: 0.8; font-size: 0.9rem; margin-bottom: 0.5rem;">${task.description}</div>
                <div style="display: flex; gap: 1rem; font-size: 0.8rem;">
                    <span style="background: ${
                      task.priority === 'high' ? '#ff6b6b' : 
                      task.priority === 'medium' ? '#feca57' : '#48dbfb'
                    }; padding: 0.2rem 0.5rem; border-radius: 4px; color: white;">
                        ${task.priority.toUpperCase()} PRIORITY
                    </span>
                    <span style="background: rgba(255,255,255,0.2); padding: 0.2rem 0.5rem; border-radius: 4px;">
                        ${task.type.toUpperCase()}
                    </span>
                </div>
            </div>
        `).join('')}
    </div>
    `
  );

  return [
    {
      path: 'index.html',
      content: htmlContent,
      type: 'file'
    }
  ];
}

/**
 * Export project data for deployment
 */
export function exportProjectForDeployment(projectData: any): {
  siteFiles: PuterSiteFile[];
  siteName: string;
  description: string;
} {
  const siteFiles = generateProjectPortfolio(projectData);
  return {
    siteFiles,
    siteName: `${projectData.name.toLowerCase().replace(/[^a-z0-9]/g, '-')}-portfolio`,
    description: `Portfolio for ${projectData.name} project`
  };
}

/**
 * Sanitize subdomain name
 */
export function sanitizeSubdomain(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 63); // Domain name limit
}

/**
 * Estimate deployment size
 */
export function estimateDeploymentSize(files: PuterSiteFile[]): {
  totalFiles: number;
  totalSize: number;
  formattedSize: string;
} {
  const totalFiles = files.length;
  const totalSize = files.reduce((acc, file) => acc + file.content.length, 0);
  
  const formatSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return {
    totalFiles,
    totalSize,
    formattedSize: formatSize(totalSize)
  };
}