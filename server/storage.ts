import { type TimeEntry, type InsertTimeEntry, type Employee, type InsertEmployee, type Center, type InsertCenter, type WorkSchedule, type InsertWorkSchedule } from "@shared/schema";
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
  getWorkSchedules(): Promise<WorkSchedule[]>;
  getWorkSchedulesByCenter(centerId: string): Promise<WorkSchedule[]>;
  getWorkSchedulesByEmployee(employeeId: string): Promise<WorkSchedule[]>;
  createWorkSchedule(schedule: InsertWorkSchedule): Promise<WorkSchedule>;
  updateWorkSchedule(id: string, schedule: Partial<WorkSchedule>): Promise<WorkSchedule | undefined>;
  deleteWorkSchedule(id: string): Promise<boolean>;
  deleteWorkSchedulesByDate(date: Date): Promise<number>;
  toggleEmployeeWorkDay(employeeId: string, centerId: string, date: Date): Promise<WorkSchedule>;
  ensureEmployeeWorkDay(employeeId: string, centerId: string, date: Date): Promise<WorkSchedule>;
}

export class MemStorage implements IStorage {
  private timeEntries: Map<string, TimeEntry>;
  private centers: Map<string, Center>;
  private employees: Map<string, Employee>;
  private workSchedules: Map<string, WorkSchedule>;

  constructor() {
    this.timeEntries = new Map();
    this.centers = new Map();
    this.employees = new Map();
    this.workSchedules = new Map();
    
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
    // Delete all work schedules for this employee first
    const schedules = Array.from(this.workSchedules.values())
      .filter(schedule => schedule.employeeId === id);
    schedules.forEach(schedule => this.workSchedules.delete(schedule.id));
    
    return this.employees.delete(id);
  }

  async getWorkSchedules(): Promise<WorkSchedule[]> {
    return Array.from(this.workSchedules.values()).sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
    );
  }

  async getWorkSchedulesByCenter(centerId: string): Promise<WorkSchedule[]> {
    return Array.from(this.workSchedules.values())
      .filter(schedule => schedule.centerId === centerId)
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }

  async getWorkSchedulesByEmployee(employeeId: string): Promise<WorkSchedule[]> {
    return Array.from(this.workSchedules.values())
      .filter(schedule => schedule.employeeId === employeeId)
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }

  async createWorkSchedule(insertSchedule: InsertWorkSchedule): Promise<WorkSchedule> {
    const id = randomUUID();
    const schedule: WorkSchedule = {
      id,
      employeeId: insertSchedule.employeeId,
      centerId: insertSchedule.centerId,
      date: insertSchedule.date,
      isScheduled: insertSchedule.isScheduled ?? true,
      createdAt: new Date(),
    };
    this.workSchedules.set(id, schedule);
    return schedule;
  }

  async updateWorkSchedule(id: string, update: Partial<WorkSchedule>): Promise<WorkSchedule | undefined> {
    const schedule = this.workSchedules.get(id);
    if (!schedule) return undefined;

    const updatedSchedule = { ...schedule, ...update };
    this.workSchedules.set(id, updatedSchedule);
    return updatedSchedule;
  }

  async deleteWorkSchedule(id: string): Promise<boolean> {
    return this.workSchedules.delete(id);
  }

  async toggleEmployeeWorkDay(employeeId: string, centerId: string, date: Date): Promise<WorkSchedule> {
    // Normalize date to start of day
    const normalizedDate = new Date(date);
    normalizedDate.setHours(0, 0, 0, 0);

    // Find existing schedule for this employee/center/date
    const existingSchedule = Array.from(this.workSchedules.values())
      .find(schedule => 
        schedule.employeeId === employeeId && 
        schedule.centerId === centerId && 
        new Date(schedule.date).getTime() === normalizedDate.getTime()
      );

    if (existingSchedule) {
      // Toggle existing schedule
      const updated = await this.updateWorkSchedule(existingSchedule.id, {
        isScheduled: !existingSchedule.isScheduled
      });
      return updated!;
    } else {
      // Create new schedule
      return await this.createWorkSchedule({
        employeeId,
        centerId,
        date: normalizedDate,
        isScheduled: true,
      });
    }
  }

  async ensureEmployeeWorkDay(employeeId: string, centerId: string, date: Date): Promise<WorkSchedule> {
    // Normalize date to start of day
    const normalizedDate = new Date(date);
    normalizedDate.setHours(0, 0, 0, 0);

    // Find existing schedule for this employee/center/date
    const existingSchedule = Array.from(this.workSchedules.values())
      .find(schedule => 
        schedule.employeeId === employeeId && 
        schedule.centerId === centerId && 
        new Date(schedule.date).getTime() === normalizedDate.getTime()
      );

    if (existingSchedule) {
      // Ensure existing schedule is set to true
      if (!existingSchedule.isScheduled) {
        const updated = await this.updateWorkSchedule(existingSchedule.id, {
          isScheduled: true
        });
        return updated!;
      }
      return existingSchedule;
    } else {
      // Create new schedule with isScheduled: true
      return await this.createWorkSchedule({
        employeeId,
        centerId,
        date: normalizedDate,
        isScheduled: true,
      });
    }
  }

  async deleteWorkSchedulesByDate(date: Date): Promise<number> {
    // Normalize date to start of day
    const normalizedDate = new Date(date);
    normalizedDate.setHours(0, 0, 0, 0);

    // Find all schedules for this date
    const schedulesToDelete = Array.from(this.workSchedules.values())
      .filter(schedule => {
        const scheduleDate = new Date(schedule.date);
        scheduleDate.setHours(0, 0, 0, 0);
        return scheduleDate.getTime() === normalizedDate.getTime();
      });

    // Delete each schedule
    let deletedCount = 0;
    for (const schedule of schedulesToDelete) {
      if (this.workSchedules.delete(schedule.id)) {
        deletedCount++;
      }
    }

    return deletedCount;
  }
}

export const storage = new MemStorage();
