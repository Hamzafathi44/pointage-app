import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const timeEntries = pgTable("time_entries", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  checkInTime: timestamp("check_in_time").notNull(),
  checkOutTime: timestamp("check_out_time"),
  note: text("note"),
  section: text("section"), // work section/location
  employeeNames: text("employee_names").array(), // array of selected employee names
  isActive: boolean("is_active").notNull().default(false),
  duration: text("duration"), // stored as "HH:MM:SS" format
  regularHours: text("regular_hours"), // hours up to 9 hours
  overtimeHours: text("overtime_hours"), // hours over 9 hours
  isModified: boolean("is_modified").notNull().default(false), // indicates if note was modified after creation
});

export const centers = pgTable("centers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull().unique(),
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
});

export const employees = pgTable("employees", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  centerId: varchar("center_id").references(() => centers.id, { onDelete: "cascade" }).notNull(),
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
});

// Work schedules for employees
export const workSchedules = pgTable("work_schedules", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  employeeId: varchar("employee_id").references(() => employees.id, { onDelete: "cascade" }).notNull(),
  centerId: varchar("center_id").references(() => centers.id, { onDelete: "cascade" }).notNull(),
  date: timestamp("date").notNull(), // Date of the work day
  isScheduled: boolean("is_scheduled").notNull().default(true),
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
});

export const insertTimeEntrySchema = createInsertSchema(timeEntries).pick({
  checkInTime: true,
  checkOutTime: true,
  note: true,
  section: true,
  employeeNames: true,
  isActive: true,
  duration: true,
  regularHours: true,
  overtimeHours: true,
  isModified: true,
});

export const insertCenterSchema = createInsertSchema(centers).omit({
  id: true,
  createdAt: true,
});

export const insertEmployeeSchema = createInsertSchema(employees).omit({
  id: true,
  createdAt: true,
});

export const insertWorkScheduleSchema = createInsertSchema(workSchedules).omit({
  id: true,
  createdAt: true,
});

export type InsertTimeEntry = z.infer<typeof insertTimeEntrySchema>;
export type TimeEntry = typeof timeEntries.$inferSelect;
export type InsertCenter = z.infer<typeof insertCenterSchema>;
export type Center = typeof centers.$inferSelect;
export type InsertEmployee = z.infer<typeof insertEmployeeSchema>;
export type Employee = typeof employees.$inferSelect;
export type InsertWorkSchedule = z.infer<typeof insertWorkScheduleSchema>;
export type WorkSchedule = typeof workSchedules.$inferSelect;
