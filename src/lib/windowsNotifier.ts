
export const WindowsNotificationService = {
  isAvailable: () => {
    const available =
      typeof window !== 'undefined' &&
      (window as any).electronAPI &&
      (window as any).electronAPI.showNotification;
    
    console.log(`WindowsNotificationService: electronAPI is ${available ? 'available' : 'NOT available'}.`);
    return available;
  },

  showNotification: (title: string, body: string) => {
    if (WindowsNotificationService.isAvailable()) {
      (window as any).electronAPI.showNotification({ title, body });
      console.log(`Notification sent: ${title} - ${body}`);
    } else {
      console.warn('WindowsNotificationService: electronAPI is not available. Ensure you are running the app within the desktop client to receive notifications.');
    }
  },
};
