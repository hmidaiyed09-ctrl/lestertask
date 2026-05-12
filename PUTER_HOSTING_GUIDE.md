# Puter Hosting Integration Guide

## Overview

LesterTask now includes full integration with Puter hosting, allowing you to deploy websites directly from the application. This feature enables you to:

- Deploy project portfolios automatically
- Use pre-built website templates
- Upload and deploy custom websites
- Manage all your deployments from one place

## Features

### 🚀 Quick Project Portfolio Deployment
- One-click deployment of project portfolios
- Automatic generation of beautiful project showcase pages
- Real-time project progress and task tracking
- Custom subdomain support

### 📋 Website Templates
- **Simple Portfolio**: Clean and minimalist portfolio website
- **Product Landing Page**: Modern landing page for products/services
- **Task Dashboard**: Interactive task management dashboard
- More templates coming soon!

### 🛠️ Custom Website Deployment
- Upload multiple files (HTML, CSS, JS)
- File validation and error checking
- Custom subdomain configuration
- Real-time deployment status

### 📊 Deployment Management
- View all your deployments in one place
- Copy URLs and open live sites
- Track deployment status and history
- Delete old deployments

## How to Use

### 1. Access Puter Hosting
Navigate to **Puter Hosting** from the sidebar menu in LesterTask.

### 2. Deploy from Templates
1. Go to the **Templates** tab
2. Select a template that fits your needs
3. Enter a site name and optional custom subdomain
4. Click **Deploy Template**
5. Your site will be live in seconds!

### 3. Deploy Project Portfolio
1. Go to your **Projects** page
2. Click the **Deploy** button on any project card
3. Configure your subdomain (optional)
4. Click **Deploy Portfolio**
5. Share your project progress with the world!

### 4. Custom Website Deployment
1. Go to the **Custom Deploy** tab
2. Enter your site name and subdomain
3. Add your HTML, CSS, and JavaScript files
4. Click **Deploy Custom Site**
5. Your custom website is now live!

### 5. Manage Deployments
1. Go to the **My Deployments** tab
2. View all your live websites
3. Copy URLs, open sites, or delete old deployments

## Technical Details

### Puter Integration
- Uses Puter's free hosting platform
- Automatic subdomain generation with `.puter.site` domain
- No server management required
- Instant deployment and updates

### File Structure
```
src/
├── lib/
│   ├── puterHosting.ts      # Main Puter service
│   ├── puterUtils.ts        # Utility functions
│   └── types.ts             # TypeScript types
├── app/
│   └── puter-hosting/       # Main hosting page
└── components/
    └── puter-deploy-button.tsx  # Deploy button component
```

### Supported File Types
- HTML files (.html, .htm)
- CSS files (.css)
- JavaScript files (.js)
- Plain text files (.txt, .md)
- JSON files (.json)

### Limitations
- Files are loaded via browser (no server-side processing)
- Maximum recommended file size: 1MB per file
- No backend/server-side functionality
- Public hosting only (no private deployments)

## Examples

### Simple HTML Page
```html
<!DOCTYPE html>
<html>
<head>
    <title>My Site</title>
    <style>
        body { font-family: Arial, sans-serif; }
    </style>
</head>
<body>
    <h1>Welcome to my website!</h1>
    <p>Deployed with LesterTask and Puter.</p>
</body>
</html>
```

### Project Portfolio Auto-Generation
When you deploy a project portfolio, LesterTask automatically generates:
- Project overview with progress tracking
- Task completion statistics
- Beautiful progress bars and charts
- Responsive design that works on all devices

## Security & Privacy

- All deployments are public and accessible via the internet
- Do not include sensitive information in deployed files
- Puter hosting follows their terms of service and privacy policy
- LesterTask stores deployment records locally in your browser

## Troubleshooting

### Common Issues

**Deployment Failed**
- Check that you have at least one file with content
- Ensure index.html exists and has valid HTML
- Verify your internet connection

**Subdomain Not Available**
- Try a different subdomain name
- Use the random subdomain generator
- Subdomains must be unique across all Puter users

**Files Not Loading**
- Check file paths and names
- Ensure HTML references correct CSS/JS file paths
- Verify all files have content

### Getting Help

1. Check the browser console for error messages
2. Verify all files are properly formatted
3. Test your HTML/CSS locally before deploying
4. Use the provided templates as starting points

## Future Enhancements

Planned features for upcoming releases:
- [ ] Domain name support
- [ ] File upload via drag & drop
- [ ] More website templates
- [ ] Deployment history and rollback
- [ ] Collaboration features
- [ ] Integration with external Git repositories

---

**Happy Deploying! 🚀**

Built with ❤️ by the LesterTask team