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
  isActive: boolean("is_active").notNull().default(false),
  duration: text("duration"), // stored as "HH:MM:SS" format
  regularHours: text("regular_hours"), // hours up to 9 hours
  overtimeHours: text("overtime_hours"), // hours over 9 hours
});

export const insertTimeEntrySchema = createInsertSchema(timeEntries).pick({
  checkInTime: true,
  checkOutTime: true,
  note: true,
  section: true,
  isActive: true,
  duration: true,
  regularHours: true,
  overtimeHours: true,
});

export type InsertTimeEntry = z.infer<typeof insertTimeEntrySchema>;
export type TimeEntry = typeof timeEntries.$inferSelect;
