'use client';

import React, { useCallback } from 'react';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

interface TimeInputProps extends React.ComponentProps<typeof Input> {
  value?: string;
  onValueChange?: (value: string) => void;
}

export const TimeInput24h = React.forwardRef<HTMLInputElement, TimeInputProps>(
  ({ className, value, onValueChange, onChange, ...props }, ref) => {
    const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
      let timeValue = e.target.value;
      
      // Ensure 24-hour format only
      if (timeValue && !timeValue.includes('AM') && !timeValue.includes('PM')) {
        // If the browser returns time in 12-hour format, convert to 24-hour
        const timePattern = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
        if (timePattern.test(timeValue)) {
          // Already in 24-hour format
          onValueChange?.(timeValue);
        } else {
          // Try to parse and convert to 24-hour format
          const [hours, minutes] = timeValue.split(':').map(v => parseInt(v, 10));
          if (!isNaN(hours) && !isNaN(minutes)) {
            const hour24 = hours;
            const formattedTime = `${hour24.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
            onValueChange?.(formattedTime);
          }
        }
      }
      
      onChange?.(e);
    }, [onChange, onValueChange]);

    return (
      <Input
        ref={ref}
        type="time"
        step="60"
        value={value}
        onChange={handleChange}
        className={cn('time-24h', className)}
        {...props}
      />
    );
  }
);

TimeInput24h.displayName = 'TimeInput24h';