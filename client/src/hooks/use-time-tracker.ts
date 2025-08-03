import { useState, useEffect } from "react";
import { TimeEntry } from "@shared/schema";
import { localStorage } from "@/lib/storage";
import { formatDuration, getDurationInMs, calculateOvertimeHours } from "@/lib/time-utils";
import { useQueryClient } from "@tanstack/react-query";

export function useTimeTracker() {
  const [activeEntries, setActiveEntries] = useState<TimeEntry[]>([]);
  const queryClient = useQueryClient();
  
  useEffect(() => {
    // Load active entries from localStorage on mount
    const storedActiveEntries = localStorage.getActiveEntries();
    setActiveEntries(storedActiveEntries);
  }, []);

  const checkIn = async (note?: string, section?: string, employeeNames?: string[]) => {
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

    // Auto-mark work schedule entries for employees immediately on check-in
    if (employeeNames && section) {
      try {
        // Get the center ID by name
        const centersResponse = await fetch('/api/centers');
        const centers = await centersResponse.json();
        const matchingCenter = centers.find((c: any) => c.name === section);
        
        if (matchingCenter) {
          // Get employees for this center
          const employeesResponse = await fetch(`/api/employees/center/${matchingCenter.id}`);
          const employees = await employeesResponse.json();
          
          // Create work schedule entries for each employee who checked in
          for (const employeeName of employeeNames) {
            const employee = employees.find((emp: any) => emp.name === employeeName);
            if (employee) {
              // Use the check-in date for marking work schedules
              const workDate = new Date(newEntry.checkInTime);
              workDate.setHours(0, 0, 0, 0); // Normalize to start of check-in day
              
              console.log('Check-in time:', newEntry.checkInTime);
              console.log('Work date created:', workDate);
              console.log('Work date ISO:', workDate.toISOString());
              
              // Ensure work schedule is set to true for this employee
              await fetch('/api/work-schedules/ensure', {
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
          
          // Invalidate work schedules cache to refresh Planning screen for this specific center
          queryClient.invalidateQueries({ 
            queryKey: ['/api/work-schedules/center', matchingCenter.id] 
          });
          
          // Also invalidate all center work schedules to ensure cross-center updates
          queryClient.invalidateQueries({ 
            queryKey: ['/api/work-schedules/center'] 
          });
        }
      } catch (error) {
        console.error('Failed to auto-create work schedules on check-in:', error);
      }
    }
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
              // Use the check-in date for marking work schedules (not check-out date)
              const workDate = new Date(updatedEntry.checkInTime);
              workDate.setHours(0, 0, 0, 0); // Normalize to start of check-in day
              
              // Ensure work schedule is set to true for this employee
              await fetch('/api/work-schedules/ensure', {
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
          
          // Invalidate work schedules cache to refresh Planning screen for this specific center
          queryClient.invalidateQueries({ 
            queryKey: ['/api/work-schedules/center', matchingCenter.id] 
          });
          
          // Also invalidate all center work schedules to ensure cross-center updates
          queryClient.invalidateQueries({ 
            queryKey: ['/api/work-schedules/center'] 
          });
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

  const deleteSession = async (entryId: string) => {
    // Get the entry to delete first
    const allEntries = localStorage.getTimeEntries();
    const entryToDelete = allEntries.find(entry => entry.id === entryId);
    
    if (!entryToDelete) return;

    // Auto-remove work schedule entries for employees when session is deleted
    if (entryToDelete.employeeNames && entryToDelete.section) {
      try {
        // Get the center ID by name
        const centersResponse = await fetch('/api/centers');
        const centers = await centersResponse.json();
        const matchingCenter = centers.find((c: any) => c.name === entryToDelete.section);
        
        if (matchingCenter) {
          // Get employees for this center
          const employeesResponse = await fetch(`/api/employees/center/${matchingCenter.id}`);
          const employees = await employeesResponse.json();
          
          // Remove work schedule entries for each employee who was in the deleted session
          for (const employeeName of entryToDelete.employeeNames) {
            const employee = employees.find((emp: any) => emp.name === employeeName);
            if (employee) {
              const workDate = new Date(entryToDelete.checkInTime);
              workDate.setHours(0, 0, 0, 0); // Normalize to start of day
              
              // Check if there are other sessions for this employee on this day
              const otherSessionsForEmployee = allEntries.filter(entry => 
                entry.id !== entryId && 
                entry.employeeNames?.includes(employeeName) &&
                new Date(entry.checkInTime).toDateString() === workDate.toDateString()
              );
              
              // Only remove work schedule if no other sessions exist for this employee on this day
              if (otherSessionsForEmployee.length === 0) {
                // Get existing work schedules for this employee on this date
                const workSchedulesResponse = await fetch(`/api/work-schedules/center/${matchingCenter.id}`);
                const workSchedules = await workSchedulesResponse.json();
                
                const existingSchedule = workSchedules.find((ws: any) => 
                  ws.employeeId === employee.id && 
                  new Date(ws.date).toDateString() === workDate.toDateString()
                );
                
                if (existingSchedule) {
                  await fetch(`/api/work-schedules/${existingSchedule.id}`, {
                    method: 'DELETE',
                  });
                  
                  // Invalidate work schedules cache to refresh Planning screen
                  queryClient.invalidateQueries({ 
                    queryKey: ['/api/work-schedules/center', matchingCenter.id] 
                  });
                }
              }
            }
          }
        }
      } catch (error) {
        console.error('Failed to auto-remove work schedules on session delete:', error);
      }
    }

    // Remove from localStorage
    const updatedEntries = allEntries.filter(entry => entry.id !== entryId);
    localStorage.setTimeEntries(updatedEntries);
    
    // Remove from active entries if it was active
    const updatedActiveEntries = activeEntries.filter(entry => entry.id !== entryId);
    setActiveEntries(updatedActiveEntries);
    localStorage.setActiveEntries(updatedActiveEntries);
  };

  const isCheckedIn = activeEntries.length > 0;

  return {
    activeEntries,
    isCheckedIn,
    checkIn,
    checkOut,
    checkOutAll,
    updateEntryNote,
    deleteSession,
  };
}
