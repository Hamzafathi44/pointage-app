import { type TimeEntry, type InsertTimeEntry, type Employee, type InsertEmployee } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getTimeEntries(): Promise<TimeEntry[]>;
  getActiveEntry(): Promise<TimeEntry | undefined>;
  createTimeEntry(entry: InsertTimeEntry): Promise<TimeEntry>;
  updateTimeEntry(id: string, entry: Partial<TimeEntry>): Promise<TimeEntry | undefined>;
  deleteTimeEntry(id: string): Promise<boolean>;
  getEmployees(): Promise<Employee[]>;
  createEmployee(employee: InsertEmployee): Promise<Employee>;
  deleteEmployee(id: string): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private timeEntries: Map<string, TimeEntry>;
  private employees: Map<string, Employee>;

  constructor() {
    this.timeEntries = new Map();
    this.employees = new Map();
    
    // Add some default employees
    const defaultEmployees = ["John Smith", "Jane Doe", "Mike Johnson", "Sarah Wilson", "Alex Brown"];
    defaultEmployees.forEach(name => {
      const id = randomUUID();
      this.employees.set(id, {
        id,
        name,
        createdAt: new Date(),
      });
    });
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
      employeeNames: insertEntry.employeeNames || null,
      duration: insertEntry.duration || null,
      regularHours: insertEntry.regularHours || null,
      overtimeHours: insertEntry.overtimeHours || null,
      isActive: insertEntry.isActive ?? false,
      isModified: insertEntry.isModified ?? false,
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

  async getEmployees(): Promise<Employee[]> {
    return Array.from(this.employees.values()).sort((a, b) => a.name.localeCompare(b.name));
  }

  async createEmployee(insertEmployee: InsertEmployee): Promise<Employee> {
    const id = randomUUID();
    const employee: Employee = {
      id,
      name: insertEmployee.name,
      createdAt: new Date(),
    };
    this.employees.set(id, employee);
    return employee;
  }

  async deleteEmployee(id: string): Promise<boolean> {
    return this.employees.delete(id);
  }
}

export const storage = new MemStorage();
