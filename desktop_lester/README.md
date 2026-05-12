# LesterTask Desktop

Desktop version of LesterTask built with Electron for enhanced notification support and system integration.

## Features

- **System Tray Integration**: Minimize to tray and access quick actions
- **Enhanced Notifications**: 
  - System notifications (corner pop-ups)
  - Persistent alerts (dialog boxes that require user action)
  - User-configurable notification preferences
- **Desktop Integration**: Native Windows integration with proper window management
- **Offline Capability**: Works even when the web version is not accessible
- **Single Instance**: Prevents multiple app instances from running

## Setup

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Start the Web Application** (in the main project directory):
   ```bash
   cd ..
   npm run dev
   ```
   This will start the Next.js app on http://localhost:9002

3. **Run the Desktop App**:
   ```bash
   npm run dev
   ```

## Building for Distribution

1. **Build the executable**:
   ```bash
   npm run build:win
   ```

2. **Create installer**:
   ```bash
   npm run dist
   ```

The built application will be in the `dist` folder.

## Notification System

The desktop app provides two types of notifications that users can configure:

### System Notifications
- Appear in the corner of the screen
- Automatically disappear after a few seconds
- Click to focus the app
- Can be disabled in settings or system tray menu

### Persistent Alerts
- Modal dialog boxes that require user interaction
- Perfect for important deadlines and reminders
- Options to dismiss or snooze (5 minutes)
- Can be disabled in settings or system tray menu

### Usage in Web App

The desktop app exposes a global `desktopNotifications` object that the web application can use:

```javascript
// Show a simple notification
window.desktopNotifications?.showNotification('Task Reminder', 'Don\'t forget your meeting!');

// Show a task reminder
window.desktopNotifications?.showTaskReminder(task, { persistent: false });

// Show a deadline alert (persistent by default)
window.desktopNotifications?.showDeadlineAlert(task, { urgent: true });
```

## System Tray Menu

Right-click the system tray icon to access:
- Show/Hide LesterTask
- Notification preferences
- Quit application

## Development

- `npm run dev` - Run in development mode with DevTools
- `npm run start` - Run in production mode
- `npm run pack` - Create unpacked build for testing

## File Structure

```
desktop_lester/
├── main.js          # Main Electron process
├── preload.js       # Preload script for secure IPC
├── assets/          # Icons and resources
├── dist/            # Built application (after build)
└── package.json     # Dependencies and build config
```

## Requirements

- Node.js 16 or higher
- Windows 10/11 (primary target)
- The main LesterTask web application running on localhost:9002

## Troubleshooting

1. **App won't start**: Make sure the web application is running on port 9002
2. **Notifications not working**: Check Windows notification settings
3. **Tray icon missing**: Ensure assets/tray-icon.png exists
4. **Build fails**: Check that all dependencies are installed

## Future Enhancements

- [ ] Auto-updater integration
- [ ] Offline task caching
- [ ] Custom notification sounds
- [ ] Keyboard shortcuts
- [ ] Multi-monitor support
- [ ] macOS and Linux support