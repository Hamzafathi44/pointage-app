import { type TimeEntry, type InsertTimeEntry, type Employee, type InsertEmployee, type Center, type InsertCenter } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getTimeEntries(): Promise<TimeEntry[]>;
  getActiveEntry(): Promise<TimeEntry | undefined>;
  createTimeEntry(entry: InsertTimeEntry): Promise<TimeEntry>;
  updateTimeEntry(id: string, entry: Partial<TimeEntry>): Promise<TimeEntry | undefined>;
  deleteTimeEntry(id: string): Promise<boolean>;
  getCenters(): Promise<Center[]>;
  createCenter(center: InsertCenter): Promise<Center>;
  deleteCenter(id: string): Promise<boolean>;
  getEmployees(): Promise<Employee[]>;
  getEmployeesByCenter(centerId: string): Promise<Employee[]>;
  createEmployee(employee: InsertEmployee): Promise<Employee>;
  deleteEmployee(id: string): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private timeEntries: Map<string, TimeEntry>;
  private centers: Map<string, Center>;
  private employees: Map<string, Employee>;

  constructor() {
    this.timeEntries = new Map();
    this.centers = new Map();
    this.employees = new Map();
    
    // Add default centers
    const defaultCenters = [
      "FBS Réparation",
      "Oulad Ayad", 
      "FBS Détection",
      "FBS Réfection",
      "Souk sebt"
    ];
    
    const centerIds: string[] = [];
    defaultCenters.forEach(name => {
      const id = randomUUID();
      centerIds.push(id);
      this.centers.set(id, {
        id,
        name,
        createdAt: new Date(),
      });
    });

    // Add some default employees for each center
    const defaultEmployees = [
      { names: ["Ahmed Ben Ali", "Fatima Zahra", "Mohamed Alami"], centerIndex: 0 },
      { names: ["Youssef Berrada", "Aicha Benali", "Hassan Tazi"], centerIndex: 1 },
      { names: ["Omar Kettani", "Zineb Fassi", "Karim Benjelloun"], centerIndex: 2 },
      { names: ["Rachid Alaoui", "Nadia Chraibi", "Khalid Benkirane"], centerIndex: 3 },
      { names: ["Said Lahlou", "Imane Bennani", "Abderrahim Filali"], centerIndex: 4 },
    ];
    
    defaultEmployees.forEach(({ names, centerIndex }) => {
      const centerId = centerIds[centerIndex];
      names.forEach(name => {
        const id = randomUUID();
        this.employees.set(id, {
          id,
          name,
          centerId,
          createdAt: new Date(),
        });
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

  async getCenters(): Promise<Center[]> {
    return Array.from(this.centers.values()).sort((a, b) => a.name.localeCompare(b.name));
  }

  async createCenter(insertCenter: InsertCenter): Promise<Center> {
    const id = randomUUID();
    const center: Center = {
      id,
      name: insertCenter.name,
      createdAt: new Date(),
    };
    this.centers.set(id, center);
    return center;
  }

  async deleteCenter(id: string): Promise<boolean> {
    // Delete all employees in this center first
    const employeesToDelete = Array.from(this.employees.values())
      .filter(emp => emp.centerId === id);
    employeesToDelete.forEach(emp => this.employees.delete(emp.id));
    
    return this.centers.delete(id);
  }

  async getEmployees(): Promise<Employee[]> {
    return Array.from(this.employees.values()).sort((a, b) => a.name.localeCompare(b.name));
  }

  async getEmployeesByCenter(centerId: string): Promise<Employee[]> {
    return Array.from(this.employees.values())
      .filter(emp => emp.centerId === centerId)
      .sort((a, b) => a.name.localeCompare(b.name));
  }

  async createEmployee(insertEmployee: InsertEmployee): Promise<Employee> {
    const id = randomUUID();
    const employee: Employee = {
      id,
      name: insertEmployee.name,
      centerId: insertEmployee.centerId,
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
