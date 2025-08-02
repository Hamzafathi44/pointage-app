import { useState, useEffect } from "react";
import { TimeEntry } from "@shared/schema";
import { localStorage } from "@/lib/storage";
import { formatDuration, getDurationInMs, calculateOvertimeHours } from "@/lib/time-utils";

export function useTimeTracker() {
  const [activeEntry, setActiveEntry] = useState<TimeEntry | null>(null);
  const [sessionTimer, setSessionTimer] = useState("00:00:00");

  useEffect(() => {
    // Load active entry from localStorage on mount
    const storedActiveEntry = localStorage.getActiveEntry();
    setActiveEntry(storedActiveEntry);
  }, []);

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;

    if (activeEntry) {
      // Calculate current duration immediately when component loads
      const updateTimer = () => {
        const checkInTime = new Date(activeEntry.checkInTime);
        const duration = getDurationInMs(checkInTime);
        setSessionTimer(formatDuration(duration));
      };
      
      // Update immediately
      updateTimer();
      
      // Then update every second
      interval = setInterval(updateTimer, 1000);
    }

    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [activeEntry]);

  const checkIn = (note?: string, section?: string) => {
    const newEntry: TimeEntry = {
      id: crypto.randomUUID(),
      checkInTime: new Date(),
      checkOutTime: null,
      note: note || null,
      section: section || null,
      isActive: true,
      duration: null,
      regularHours: null,
      overtimeHours: null,
    };

    setActiveEntry(newEntry);
    localStorage.setActiveEntry(newEntry);
    localStorage.addTimeEntry(newEntry);
  };

  const checkOut = () => {
    if (!activeEntry) return;

    const checkOutTime = new Date();
    const duration = getDurationInMs(new Date(activeEntry.checkInTime), checkOutTime);
    const formattedDuration = formatDuration(duration);
    const { regularHours, overtimeHours } = calculateOvertimeHours(duration);

    const updatedEntry: TimeEntry = {
      ...activeEntry,
      checkOutTime,
      isActive: false,
      duration: formattedDuration,
      regularHours,
      overtimeHours,
    };

    setActiveEntry(null);
    localStorage.setActiveEntry(null);
    localStorage.updateTimeEntry(activeEntry.id, updatedEntry);
  };

  return {
    activeEntry,
    sessionTimer,
    checkIn,
    checkOut,
    isCheckedIn: !!activeEntry,
  };
}
