import { TimeEntry } from "@shared/schema";

const STORAGE_KEY = "pointage_time_entries";
const ACTIVE_ENTRY_KEY = "pointage_active_entry";
const ACTIVE_ENTRIES_KEY = "pointage_active_entries";
const SECTIONS_KEY = "pointage_sections";

// Default work sections
const DEFAULT_SECTIONS = [
  "FBS Réparation",
  "Oulad Ayad reparation", 
  "FBS Détection",
  "FBS Réfection",
  "Souk sebt reparation"
];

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

  getActiveEntries(): TimeEntry[] {
    try {
      const data = window.localStorage.getItem(ACTIVE_ENTRIES_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },

  setActiveEntries(entries: TimeEntry[]): void {
    try {
      window.localStorage.setItem(ACTIVE_ENTRIES_KEY, JSON.stringify(entries));
    } catch (error) {
      console.error("Failed to save active entries to localStorage:", error);
    }
  },

  addTimeEntry(entry: TimeEntry): void {
    const entries = this.getTimeEntries();
    entries.unshift(entry);
    this.setTimeEntries(entries);
  },

  updateTimeEntry(updatedEntry: TimeEntry): void {
    const entries = this.getTimeEntries();
    const index = entries.findIndex(entry => entry.id === updatedEntry.id);
    if (index !== -1) {
      entries[index] = updatedEntry;
      this.setTimeEntries(entries);
    }
  },

  deleteTimeEntry(entryId: string): void {
    const entries = this.getTimeEntries();
    const filteredEntries = entries.filter(entry => entry.id !== entryId);
    this.setTimeEntries(filteredEntries);
    
    // Also remove from active entries if it exists there
    const activeEntries = this.getActiveEntries();
    const filteredActiveEntries = activeEntries.filter(entry => entry.id !== entryId);
    this.setActiveEntries(filteredActiveEntries);
  },

  getSections(): string[] {
    try {
      const stored = window.localStorage.getItem(SECTIONS_KEY);
      if (stored) {
        const sections = JSON.parse(stored);
        return [...DEFAULT_SECTIONS, ...sections];
      }
      return DEFAULT_SECTIONS;
    } catch {
      return DEFAULT_SECTIONS;
    }
  },

  addSection(section: string): void {
    try {
      const sections = this.getSections();
      const customSections = sections.slice(DEFAULT_SECTIONS.length);
      if (!customSections.includes(section) && !DEFAULT_SECTIONS.includes(section)) {
        customSections.push(section);
        window.localStorage.setItem(SECTIONS_KEY, JSON.stringify(customSections));
      }
    } catch (error) {
      console.error("Failed to add section:", error);
    }
  },

  exportToCsv(entries: TimeEntry[], filename: string): void {
    const csvHeader = "Date,Check In,Check Out,Duration,Regular Hours,Overtime Hours,Section,Note\n";
    const csvContent = entries.map(entry => {
      const checkIn = new Date(entry.checkInTime).toLocaleString();
      const checkOut = entry.checkOutTime ? new Date(entry.checkOutTime).toLocaleString() : "Active";
      const duration = entry.duration || "0:00:00";
      const regularHours = entry.regularHours || "0:00:00";
      const overtimeHours = entry.overtimeHours || "0:00:00";
      const section = entry.section || "";
      const note = entry.note || "";
      return `"${checkIn}","${checkOut}","${duration}","${regularHours}","${overtimeHours}","${section}","${note}"`;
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
