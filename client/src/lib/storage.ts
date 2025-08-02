import { TimeEntry } from "@shared/schema";

const STORAGE_KEY = "pointage_time_entries";
const ACTIVE_ENTRY_KEY = "pointage_active_entry";

export const localStorage = {
  getTimeEntries(): TimeEntry[] {
    try {
      const data = window.localStorage.getItem(STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },

  setTimeEntries(entries: TimeEntry[]): void {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    } catch (error) {
      console.error("Failed to save time entries to localStorage:", error);
    }
  },

  getActiveEntry(): TimeEntry | null {
    try {
      const data = window.localStorage.getItem(ACTIVE_ENTRY_KEY);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  },

  setActiveEntry(entry: TimeEntry | null): void {
    try {
      if (entry) {
        window.localStorage.setItem(ACTIVE_ENTRY_KEY, JSON.stringify(entry));
      } else {
        window.localStorage.removeItem(ACTIVE_ENTRY_KEY);
      }
    } catch (error) {
      console.error("Failed to save active entry to localStorage:", error);
    }
  },

  addTimeEntry(entry: TimeEntry): void {
    const entries = this.getTimeEntries();
    entries.unshift(entry);
    this.setTimeEntries(entries);
  },

  updateTimeEntry(id: string, updates: Partial<TimeEntry>): void {
    const entries = this.getTimeEntries();
    const index = entries.findIndex(entry => entry.id === id);
    if (index !== -1) {
      entries[index] = { ...entries[index], ...updates };
      this.setTimeEntries(entries);
    }
  },

  exportToCsv(entries: TimeEntry[], filename: string): void {
    const csvHeader = "Date,Check In,Check Out,Duration,Note\n";
    const csvContent = entries.map(entry => {
      const checkIn = new Date(entry.checkInTime).toLocaleString();
      const checkOut = entry.checkOutTime ? new Date(entry.checkOutTime).toLocaleString() : "Active";
      const duration = entry.duration || "0:00:00";
      const note = entry.note || "";
      return `"${checkIn}","${checkOut}","${duration}","${note}"`;
    }).join("\n");
    
    const csv = csvHeader + csvContent;
    const blob = new Blob([csv], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    window.URL.revokeObjectURL(url);
  }
};
