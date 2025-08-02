import { type TimeEntry, type InsertTimeEntry } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getTimeEntries(): Promise<TimeEntry[]>;
  getActiveEntry(): Promise<TimeEntry | undefined>;
  createTimeEntry(entry: InsertTimeEntry): Promise<TimeEntry>;
  updateTimeEntry(id: string, entry: Partial<TimeEntry>): Promise<TimeEntry | undefined>;
  deleteTimeEntry(id: string): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private timeEntries: Map<string, TimeEntry>;

  constructor() {
    this.timeEntries = new Map();
  }

  async getTimeEntries(): Promise<TimeEntry[]> {
    return Array.from(this.timeEntries.values()).sort(
      (a, b) => new Date(b.checkInTime).getTime() - new Date(a.checkInTime).getTime()
    );
  }

  async getActiveEntry(): Promise<TimeEntry | undefined> {
    return Array.from(this.timeEntries.values()).find(entry => entry.isActive);
  }

  async createTimeEntry(insertEntry: InsertTimeEntry): Promise<TimeEntry> {
    const id = randomUUID();
    const entry: TimeEntry = { 
      ...insertEntry, 
      id,
      checkInTime: insertEntry.checkInTime,
      checkOutTime: insertEntry.checkOutTime || null,
      note: insertEntry.note || null,
      section: insertEntry.section || null,
      duration: insertEntry.duration || null,
      isActive: insertEntry.isActive ?? false,
    };
    this.timeEntries.set(id, entry);
    return entry;
  }

  async updateTimeEntry(id: string, updateData: Partial<TimeEntry>): Promise<TimeEntry | undefined> {
    const entry = this.timeEntries.get(id);
    if (!entry) return undefined;
    
    const updatedEntry = { ...entry, ...updateData };
    this.timeEntries.set(id, updatedEntry);
    return updatedEntry;
  }

  async deleteTimeEntry(id: string): Promise<boolean> {
    return this.timeEntries.delete(id);
  }
}

export const storage = new MemStorage();
