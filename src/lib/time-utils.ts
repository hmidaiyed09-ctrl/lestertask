/**
 * Time utility functions for consistent time formatting across the application
 */

/**
 * Format a time string in 24-hour format (HH:mm)
 * @param timeString The time string to format
 * @returns The formatted time string in 24-hour format
 */
export function formatTime24Hour(timeString: string): string {
  if (!timeString) return '';

  // If already in 24-hour format, return as is
  if (/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/.test(timeString)) {
    return timeString;
  }

  // If in 12-hour format with AM/PM, convert to 24-hour
  const twelveHourFormat = /^([0-9]|1[0-2]):([0-5][0-9])\s*(AM|PM)$/i;
  const match = timeString.match(twelveHourFormat);

  if (match) {
    let [, hours, minutes, period] = match;
    let hour24 = parseInt(hours, 10);

    if (period.toUpperCase() === 'PM' && hour24 < 12) {
      hour24 += 12;
    } else if (period.toUpperCase() === 'AM' && hour24 === 12) {
      hour24 = 0;
    }

    return `${hour24.toString().padStart(2, '0')}:${minutes}`;
  }

  // If no pattern matches, return the original string
  return timeString;
}

/**
 * Format a time range in 24-hour format
 * @param startTime The start time string
 * @param endTime The end time string
 * @returns The formatted time range in 24-hour format
 */
export function formatTimeRange24Hour(startTime: string, endTime: string): string {
  const formattedStart = formatTime24Hour(startTime);
  const formattedEnd = formatTime24Hour(endTime);
  return `${formattedStart} - ${formattedEnd}`;
}

/**
 * Get current time in 24-hour format (HH:mm)
 * @returns The current time in 24-hour format
 */
export function getCurrentTime24Hour(): string {
  const now = new Date();
  const hours = now.getHours().toString().padStart(2, '0');
  const minutes = now.getMinutes().toString().padStart(2, '0');
  return `${hours}:${minutes}`;
}

/**
 * Add minutes to a time string in 24-hour format
 * @param timeString The time string in 24-hour format
 * @param minutesToAdd The number of minutes to add
 * @returns The new time in 24-hour format
 */
export function addMinutesToTime(timeString: string, minutesToAdd: number): string {
  if (!timeString || !/^[0-2][0-9]:[0-5][0-9]$/.test(timeString)) {
    return timeString;
  }

  const [hours, minutes] = timeString.split(':').map(Number);
  const totalMinutes = hours * 60 + minutes + minutesToAdd;

  const newHours = Math.floor(totalMinutes / 60) % 24;
  const newMinutes = totalMinutes % 60;

  return `${newHours.toString().padStart(2, '0')}:${newMinutes.toString().padStart(2, '0')}`;
}

/**
 * Check if a time string is in 24-hour format
 * @param timeString The time string to check
 * @returns True if the time string is in 24-hour format
 */
export function is24HourFormat(timeString: string): boolean {
  return /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/.test(timeString);
}
