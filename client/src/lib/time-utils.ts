export function formatDuration(milliseconds: number): string {
  const hours = Math.floor(milliseconds / (1000 * 60 * 60));
  const minutes = Math.floor((milliseconds % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((milliseconds % (1000 * 60)) / 1000);
  
  return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

export function formatHours(milliseconds: number): string {
  const hours = milliseconds / (1000 * 60 * 60);
  return hours.toFixed(1);
}

export function getDurationInMs(checkIn: Date, checkOut?: Date): number {
  const endTime = checkOut || new Date();
  return endTime.getTime() - checkIn.getTime();
}

export function getDayStart(date: Date): Date {
  const start = new Date(date);
  start.setHours(0, 0, 0, 0);
  return start;
}

export function getWeekStart(date: Date): Date {
  const start = new Date(date);
  const day = start.getDay();
  const diff = start.getDate() - day + (day === 0 ? -6 : 1); // Monday as first day
  start.setDate(diff);
  start.setHours(0, 0, 0, 0);
  return start;
}

export function isToday(date: Date): boolean {
  const today = new Date();
  return date.toDateString() === today.toDateString();
}

export function isYesterday(date: Date): boolean {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  return date.toDateString() === yesterday.toDateString();
}

export function isThisWeek(date: Date): boolean {
  const weekStart = getWeekStart(new Date());
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekEnd.getDate() + 7);
  return date >= weekStart && date < weekEnd;
}

export function calculateOvertimeHours(durationMs: number): { regularHours: string; overtimeHours: string } {
  const NINE_HOURS_MS = 9 * 60 * 60 * 1000; // 9 hours in milliseconds
  
  if (durationMs <= NINE_HOURS_MS) {
    // No overtime
    return {
      regularHours: formatDuration(durationMs),
      overtimeHours: "00:00:00"
    };
  } else {
    // Has overtime
    const overtimeMs = durationMs - NINE_HOURS_MS;
    return {
      regularHours: formatDuration(NINE_HOURS_MS), // Regular hours capped at 9:00:00
      overtimeHours: formatDuration(overtimeMs)
    };
  }
}
