import { useState, useEffect } from "react";
import { TimeEntry } from "@shared/schema";
import { localStorage } from "@/lib/storage";
import { formatDuration, getDurationInMs, calculateOvertimeHours } from "@/lib/time-utils";

export function useTimeTracker() {
  const [activeEntries, setActiveEntries] = useState<TimeEntry[]>([]);
  
  useEffect(() => {
    // Load active entries from localStorage on mount
    const storedActiveEntries = localStorage.getActiveEntries();
    setActiveEntries(storedActiveEntries);
  }, []);

  const checkIn = (note?: string, section?: string, employeeNames?: string[]) => {
    const newEntry: TimeEntry = {
      id: crypto.randomUUID(),
      checkInTime: new Date(),
      checkOutTime: null,
      note: note || null,
      section: section || null,
      employeeNames: employeeNames || null,
      isActive: true,
      duration: null,
      regularHours: null,
      overtimeHours: null,
      isModified: false,
    };

    const updatedActiveEntries = [...activeEntries, newEntry];
    setActiveEntries(updatedActiveEntries);
    localStorage.setActiveEntries(updatedActiveEntries);
    localStorage.addTimeEntry(newEntry);
  };

  const checkOut = async (entryId: string) => {
    const entryToCheckOut = activeEntries.find(entry => entry.id === entryId);
    if (!entryToCheckOut) return;

    const checkOutTime = new Date();
    const duration = getDurationInMs(new Date(entryToCheckOut.checkInTime), checkOutTime);
    const formattedDuration = formatDuration(duration);
    const { regularHours, overtimeHours } = calculateOvertimeHours(duration);

    const updatedEntry: TimeEntry = {
      ...entryToCheckOut,
      checkOutTime,
      isActive: false,
      duration: formattedDuration,
      regularHours,
      overtimeHours,
    };

    // Update in localStorage
    localStorage.updateTimeEntry(updatedEntry);
    
    // Remove from active entries
    const updatedActiveEntries = activeEntries.filter(entry => entry.id !== entryId);
    setActiveEntries(updatedActiveEntries);
    localStorage.setActiveEntries(updatedActiveEntries);

    // Auto-create work schedule entries for employees who worked
    if (updatedEntry.employeeNames && updatedEntry.section) {
      try {
        // Get the center ID by name
        const centersResponse = await fetch('/api/centers');
        const centers = await centersResponse.json();
        const matchingCenter = centers.find((c: any) => c.name === updatedEntry.section);
        
        if (matchingCenter) {
          // Get employees for this center
          const employeesResponse = await fetch(`/api/employees/center/${matchingCenter.id}`);
          const employees = await employeesResponse.json();
          
          // Create work schedule entries for each employee who worked
          for (const employeeName of updatedEntry.employeeNames) {
            const employee = employees.find((emp: any) => emp.name === employeeName);
            if (employee) {
              const workDate = new Date(updatedEntry.checkInTime);
              workDate.setHours(0, 0, 0, 0); // Normalize to start of day
              
              // Toggle/create work schedule for this employee
              await fetch('/api/work-schedules/toggle', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  employeeId: employee.id,
                  centerId: matchingCenter.id,
                  date: workDate.toISOString(),
                }),
              });
            }
          }
        }
      } catch (error) {
        console.error('Failed to auto-create work schedules:', error);
      }
    }
  };

  const checkOutAll = async () => {
    // Process check-outs sequentially to avoid race conditions
    for (const entry of activeEntries) {
      await checkOut(entry.id);
    }
  };

  const updateEntryNote = (entryId: string, newNote: string) => {
    // Update in localStorage
    const allEntries = localStorage.getTimeEntries();
    const updatedEntries = allEntries.map(entry => 
      entry.id === entryId 
        ? { ...entry, note: newNote || null, isModified: true }
        : entry
    );
    
    // Update the localStorage with all entries
    localStorage.setTimeEntries(updatedEntries);
    
    // Update active entries if the entry is currently active
    const updatedActiveEntries = activeEntries.map(entry =>
      entry.id === entryId 
        ? { ...entry, note: newNote || null, isModified: true }
        : entry
    );
    
    if (updatedActiveEntries.some(entry => entry.id === entryId)) {
      setActiveEntries(updatedActiveEntries);
      localStorage.setActiveEntries(updatedActiveEntries);
    }
  };

  const isCheckedIn = activeEntries.length > 0;

  return {
    activeEntries,
    isCheckedIn,
    checkIn,
    checkOut,
    checkOutAll,
    updateEntryNote,
  };
}
