// Puter Hosting Service
// This service provides functionality to deploy websites using Puter's hosting platform

import { PuterDeployment, PuterHostingConfig, PuterSiteFile, PuterSiteTemplate } from './types';

// Declare Puter global interface
declare global {
  interface Window {
    puter: {
      randName: () => string;
      fs: {
        mkdir: (path: string) => Promise<void>;
        write: (path: string, content: string) => Promise<void>;
        rm: (path: string) => Promise<void>;
      };
      hosting: {
        create: (subdomain: string, directory: string) => Promise<{ subdomain: string; url: string }>;
      };
      print: (message: string) => void;
    };
  }
}

export class PuterHostingService {
  private isInitialized = false;
  
  constructor() {
    this.initializePuter();
  }

  /**
   * Initialize Puter SDK by loading the script if not already loaded
   */
  private async initializePuter(): Promise<void> {
    if (typeof window === 'undefined') {
      throw new Error('Puter hosting is only available in browser environment');
    }

    if (window.puter) {
      this.isInitialized = true;
      return;
    }

    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://js.puter.com/v2/';
      script.onload = () => {
        this.isInitialized = true;
        resolve();
      };
      script.onerror = () => {
        reject(new Error('Failed to load Puter SDK'));
      };
      document.head.appendChild(script);
    });
  }

  /**
   * Ensure Puter is initialized before making calls
   */
  private async ensureInitialized(): Promise<void> {
    if (!this.isInitialized) {
      await this.initializePuter();
    }
  }

  /**
   * Deploy a website using Puter hosting
   */
  async deployWebsite(config: PuterHostingConfig): Promise<PuterDeployment> {
    await this.ensureInitialized();

    try {
      const deployment: PuterDeployment = {
        id: crypto.randomUUID(),
        projectId: config.siteName,
        subdomain: '',
        url: '',
        status: 'deploying',
        files: config.files,
        createdAt: new Date(),
      };

      // Create a random directory name or use custom subdomain
      const dirName = window.puter.randName();
      await window.puter.fs.mkdir(dirName);

      // Write all files to the directory
      for (const file of config.files) {
        if (file.type === 'file') {
          const filePath = `${dirName}/${file.path}`;
          
          // Create nested directories if needed
          const pathParts = file.path.split('/');
          if (pathParts.length > 1) {
            let currentPath = dirName;
            for (let i = 0; i < pathParts.length - 1; i++) {
              currentPath += `/${pathParts[i]}`;
              try {
                await window.puter.fs.mkdir(currentPath);
              } catch (error) {
                // Directory might already exist, continue
              }
            }
          }
          
          await window.puter.fs.write(filePath, file.content);
        }
      }

      // Create hosting with custom subdomain or random one
      const subdomain = config.customSubdomain || window.puter.randName();
      const site = await window.puter.hosting.create(subdomain, dirName);

      deployment.subdomain = site.subdomain;
      deployment.url = `https://${site.subdomain}.puter.site`;
      deployment.status = 'deployed';
      deployment.deployedAt = new Date();

      return deployment;
    } catch (error) {
      throw new Error(`Deployment failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Generate a random subdomain name
   */
  async generateSubdomain(): Promise<string> {
    await this.ensureInitialized();
    return window.puter.randName();
  }

  /**
   * Get predefined site templates
   */
  getSiteTemplates(): PuterSiteTemplate[] {
    return [
      {
        id: 'simple-portfolio',
        name: 'Simple Portfolio',
        description: 'A clean and minimalist portfolio website',
        category: 'portfolio',
        files: [
          {
            path: 'index.html',
            type: 'file',
            content: `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>My Portfolio</title>
    <style>
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            margin: 0;
            padding: 0;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            min-height: 100vh;
        }
        .container {
            max-width: 800px;
            margin: 0 auto;
            padding: 2rem;
            text-align: center;
        }
        .header {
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
        }
        .section {
            background: rgba(255,255,255,0.1);
            border-radius: 15px;
            padding: 2rem;
            margin: 2rem 0;
            backdrop-filter: blur(10px);
        }
        .projects {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: 1rem;
            margin-top: 2rem;
        }
        .project {
            background: rgba(255,255,255,0.1);
            padding: 1.5rem;
            border-radius: 10px;
            transition: transform 0.3s ease;
        }
        .project:hover {
            transform: translateY(-5px);
        }
        .footer {
            margin-top: 3rem;
            opacity: 0.8;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>John Doe</h1>
            <p>Full Stack Developer & Designer</p>
        </div>
        
        <div class="section">
            <h2>About Me</h2>
            <p>I'm a passionate developer with experience in modern web technologies. I love creating beautiful and functional applications that solve real-world problems.</p>
        </div>
        
        <div class="section">
            <h2>My Projects</h2>
            <div class="projects">
                <div class="project">
                    <h3>Project One</h3>
                    <p>A React-based web application with modern UI/UX design.</p>
                </div>
                <div class="project">
                    <h3>Project Two</h3>
                    <p>A Node.js API with advanced authentication and data management.</p>
                </div>
                <div class="project">
                    <h3>Project Three</h3>
                    <p>A mobile-first responsive website with smooth animations.</p>
                </div>
            </div>
        </div>
        
        <div class="footer">
            <p>Built with ❤️ and deployed on Puter</p>
        </div>
    </div>
</body>
</html>`
          }
        ]
      },
      {
        id: 'landing-page',
        name: 'Product Landing Page',
        description: 'A modern landing page for your product or service',
        category: 'landing',
        files: [
          {
            path: 'index.html',
            type: 'file',
            content: `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Your Product - Landing Page</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        body {
            font-family: 'Arial', sans-serif;
            line-height: 1.6;
            color: #333;
        }
        .hero {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            text-align: center;
            padding: 100px 20px;
            min-height: 100vh;
            display: flex;
            flex-direction: column;
            justify-content: center;
        }
        .hero h1 {
            font-size: 3.5rem;
            margin-bottom: 1rem;
            text-shadow: 2px 2px 4px rgba(0,0,0,0.3);
        }
        .hero p {
            font-size: 1.3rem;
            margin-bottom: 2rem;
            opacity: 0.9;
        }
        .cta-button {
            display: inline-block;
            background: #ff6b6b;
            color: white;
            padding: 15px 30px;
            text-decoration: none;
            border-radius: 30px;
            font-size: 1.1rem;
            transition: all 0.3s ease;
            box-shadow: 0 4px 15px rgba(0,0,0,0.2);
        }
        .cta-button:hover {
            background: #ff5252;
            transform: translateY(-2px);
            box-shadow: 0 6px 20px rgba(0,0,0,0.3);
        }
        .features {
            padding: 80px 20px;
            background: #f8f9fa;
        }
        .container {
            max-width: 1200px;
            margin: 0 auto;
        }
        .features-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
            gap: 2rem;
            margin-top: 3rem;
        }
        .feature {
            background: white;
            padding: 2rem;
            border-radius: 10px;
            text-align: center;
            box-shadow: 0 5px 15px rgba(0,0,0,0.1);
            transition: transform 0.3s ease;
        }
        .feature:hover {
            transform: translateY(-5px);
        }
        .feature h3 {
            color: #667eea;
            margin-bottom: 1rem;
        }
        .footer {
            background: #333;
            color: white;
            text-align: center;
            padding: 2rem;
        }
    </style>
</head>
<body>
    <section class="hero">
        <div class="container">
            <h1>Your Amazing Product</h1>
            <p>Solve your problems with our innovative solution that makes life easier and more productive.</p>
            <a href="#features" class="cta-button">Get Started Now</a>
        </div>
    </section>
    
    <section id="features" class="features">
        <div class="container">
            <h2 style="text-align: center; margin-bottom: 2rem; color: #333;">Why Choose Us?</h2>
            <div class="features-grid">
                <div class="feature">
                    <h3>Fast & Reliable</h3>
                    <p>Our solution is built for speed and reliability, ensuring you get the best performance every time.</p>
                </div>
                <div class="feature">
                    <h3>Easy to Use</h3>
                    <p>Intuitive design and user-friendly interface make it simple for anyone to get started quickly.</p>
                </div>
                <div class="feature">
                    <h3>24/7 Support</h3>
                    <p>Our dedicated support team is available around the clock to help you with any questions or issues.</p>
                </div>
            </div>
        </div>
    </section>
    
    <footer class="footer">
        <div class="container">
            <p>&copy; 2024 Your Product. Powered by Puter Hosting.</p>
        </div>
    </footer>
</body>
</html>`
          }
        ]
      },
      {
        id: 'task-dashboard',
        name: 'Task Dashboard',
        description: 'A simple task management dashboard',
        category: 'dashboard',
        files: [
          {
            path: 'index.html',
            type: 'file',
            content: `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Task Dashboard</title>
    <style>
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            margin: 0;
            padding: 20px;
            background: #f5f7fa;
            color: #333;
        }
        .container {
            max-width: 1200px;
            margin: 0 auto;
        }
        .header {
            background: white;
            padding: 2rem;
            border-radius: 10px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
            margin-bottom: 2rem;
        }
        .header h1 {
            color: #667eea;
            margin-bottom: 0.5rem;
        }
        .stats {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 1rem;
            margin-bottom: 2rem;
        }
        .stat-card {
            background: white;
            padding: 1.5rem;
            border-radius: 10px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
            text-align: center;
        }
        .stat-number {
            font-size: 2rem;
            font-weight: bold;
            color: #667eea;
            margin-bottom: 0.5rem;
        }
        .tasks-section {
            background: white;
            padding: 2rem;
            border-radius: 10px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        }
        .task-item {
            padding: 1rem;
            border-left: 4px solid #667eea;
            margin-bottom: 1rem;
            background: #f8f9fa;
            border-radius: 0 8px 8px 0;
        }
        .task-title {
            font-weight: bold;
            margin-bottom: 0.5rem;
        }
        .task-priority {
            display: inline-block;
            padding: 0.2rem 0.8rem;
            border-radius: 20px;
            font-size: 0.8rem;
            color: white;
        }
        .priority-high { background: #ff6b6b; }
        .priority-medium { background: #feca57; }
        .priority-low { background: #48dbfb; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>Task Dashboard</h1>
            <p>Manage your tasks efficiently with this simple dashboard</p>
        </div>
        
        <div class="stats">
            <div class="stat-card">
                <div class="stat-number">12</div>
                <div>Total Tasks</div>
            </div>
            <div class="stat-card">
                <div class="stat-number">8</div>
                <div>Completed</div>
            </div>
            <div class="stat-card">
                <div class="stat-number">4</div>
                <div>Pending</div>
            </div>
            <div class="stat-card">
                <div class="stat-number">2</div>
                <div>High Priority</div>
            </div>
        </div>
        
        <div class="tasks-section">
            <h2>Recent Tasks</h2>
            <div class="task-item">
                <div class="task-title">Complete project documentation</div>
                <div class="task-priority priority-high">High Priority</div>
                <p>Finish writing the technical documentation for the new feature.</p>
            </div>
            <div class="task-item">
                <div class="task-title">Review pull requests</div>
                <div class="task-priority priority-medium">Medium Priority</div>
                <p>Review and merge pending pull requests from team members.</p>
            </div>
            <div class="task-item">
                <div class="task-title">Update dependencies</div>
                <div class="task-priority priority-low">Low Priority</div>
                <p>Update project dependencies to their latest versions.</p>
            </div>
        </div>
    </div>
</body>
</html>`
          }
        ]
      }
    ];
  }

  /**
   * Create a custom deployment from user files
   */
  async deployCustomSite(files: PuterSiteFile[], siteName: string, customSubdomain?: string): Promise<PuterDeployment> {
    const config: PuterHostingConfig = {
      siteName,
      description: `Custom deployment for ${siteName}`,
      files,
      customSubdomain
    };

    return this.deployWebsite(config);
  }

  /**
   * Deploy from a template
   */
  async deployFromTemplate(templateId: string, siteName: string, customSubdomain?: string): Promise<PuterDeployment> {
    const templates = this.getSiteTemplates();
    const template = templates.find(t => t.id === templateId);
    
    if (!template) {
      throw new Error(`Template with ID ${templateId} not found`);
    }

    const config: PuterHostingConfig = {
      siteName,
      description: `Deployment of ${template.name} template`,
      files: template.files,
      customSubdomain
    };

    return this.deployWebsite(config);
  }
}

// Export singleton instance
export const puterHostingService = new PuterHostingService();