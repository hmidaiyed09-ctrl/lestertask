# LesterTask Desktop Setup Guide

## Quick Start

### Step 1: Install Dependencies
Open a terminal in the `desktop_lester` folder and run:
```bash
npm install
```

This will install:
- Electron (for desktop app framework)
- Electron Builder (for creating installers)
- Node Notifier (for enhanced notifications)

### Step 2: Start the Web Application
In a separate terminal, go to the main project directory and start the web app:
```bash
cd ..
npm run dev
```

This starts the Next.js application on http://localhost:9002

### Step 3: Run the Desktop App
Back in the `desktop_lester` folder:
```bash
npm run dev
```

Or use the convenient scripts:
- **Windows**: Double-click `start-desktop.bat`
- **PowerShell**: Run `./start-desktop.ps1`

## What You Get

### 🔔 Enhanced Notifications
- **System Notifications**: Corner pop-ups that auto-dismiss
- **Persistent Alerts**: Modal dialogs for important reminders
- **User Control**: Toggle notification types in settings or system tray

### 🖥️ Desktop Integration
- **System Tray**: Minimize to tray, quick access menu
- **Single Instance**: Prevents multiple app instances
- **Native Feel**: Proper Windows integration

### ⚙️ Settings Control
Users can control notifications through:
1. **System Tray Menu**: Right-click the tray icon
2. **In-App Settings**: Desktop notification preferences panel
3. **Both Types**: System notifications AND persistent alerts

## Using Notifications in Your Web App

The desktop app exposes a global `desktopNotifications` object:

```javascript
// Check if running in desktop app
if (window.desktopNotifications) {
  // Show a simple notification
  window.desktopNotifications.showNotification(
    'Task Reminder', 
    'Don\'t forget your meeting!'
  );

  // Show task reminder (configurable)
  window.desktopNotifications.showTaskReminder(task, { 
    persistent: false 
  });

  // Show deadline alert (persistent by default)
  window.desktopNotifications.showDeadlineAlert(task, { 
    urgent: true 
  });
}
```

## Integration with Your Task System

To integrate with your existing task management system, you can add notification calls in your task components:

### 1. Task Reminders
```javascript
// In your task reminder logic
const showTaskReminder = (task) => {
  if (window.desktopNotifications) {
    window.desktopNotifications.showTaskReminder(task, {
      persistent: task.priority === 'high'
    });
  }
};
```

### 2. Deadline Alerts
```javascript
// For approaching deadlines
const showDeadlineAlert = (task) => {
  if (window.desktopNotifications) {
    window.desktopNotifications.showDeadlineAlert(task, {
      urgent: true,
      persistent: true
    });
  }
};
```

### 3. Settings Integration
The desktop app automatically adds notification settings to your settings page if it finds elements with these selectors:
- `[data-settings-container]`
- `.settings-page`
- `#settings`

## Building for Distribution

Once everything is working:

```bash
# Create Windows installer
npm run build:win

# The installer will be in the dist/ folder
```

## Troubleshooting

### Common Issues:

1. **"Web app not running"**
   - Make sure the main Next.js app is running on port 9002
   - Check: http://localhost:9002 in your browser

2. **"Electron not found"**
   - Run `npm install` in the desktop_lester folder
   - Make sure Node.js is installed

3. **Notifications not working**
   - Check Windows notification settings
   - Ensure the app has notification permissions

4. **Tray icon missing**
   - The app will work without icons, but you can add them to the assets/ folder

## File Structure

```
desktop_lester/
├── main.js              # Main Electron process
├── preload.js           # Secure IPC bridge
├── package.json         # Dependencies and scripts
├── assets/              # Icons (add your own)
├── start-desktop.bat    # Windows launcher
├── start-desktop.ps1    # PowerShell launcher
└── README.md           # Detailed documentation
```

## Next Steps

1. **Install dependencies**: `npm install`
2. **Test the app**: Start web app, then desktop app
3. **Customize notifications**: Modify the notification logic in your web app
4. **Add icons**: Place icon files in the assets/ folder
5. **Build installer**: `npm run build:win` when ready

The desktop app is designed to enhance your existing web application with better notification support and desktop integration, without requiring changes to your core application logic.