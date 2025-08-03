import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertTimeEntrySchema, insertEmployeeSchema, insertCenterSchema, insertWorkScheduleSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Get all time entries
  app.get("/api/time-entries", async (req, res) => {
    try {
      const entries = await storage.getTimeEntries();
      res.json(entries);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch time entries" });
    }
  });

  // Get active entry
  app.get("/api/time-entries/active", async (req, res) => {
    try {
      const activeEntry = await storage.getActiveEntry();
      res.json(activeEntry || null);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch active entry" });
    }
  });

  // Create time entry (check-in)
  app.post("/api/time-entries", async (req, res) => {
    try {
      const validatedData = insertTimeEntrySchema.parse(req.body);
      const entry = await storage.createTimeEntry(validatedData);
      res.json(entry);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to create time entry" });
      }
    }
  });

  // Update time entry (check-out)
  app.patch("/api/time-entries/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const updateData = req.body;
      const entry = await storage.updateTimeEntry(id, updateData);
      
      if (!entry) {
        res.status(404).json({ message: "Time entry not found" });
        return;
      }
      
      res.json(entry);
    } catch (error) {
      res.status(500).json({ message: "Failed to update time entry" });
    }
  });

  // Delete time entry
  app.delete("/api/time-entries/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await storage.deleteTimeEntry(id);
      
      if (!deleted) {
        res.status(404).json({ message: "Time entry not found" });
        return;
      }
      
      res.json({ message: "Time entry deleted successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete time entry" });
    }
  });

  // Center routes
  app.get("/api/centers", async (req, res) => {
    try {
      const centers = await storage.getCenters();
      res.json(centers);
    } catch (error) {
      console.error("Error fetching centers:", error);
      res.status(500).json({ error: "Failed to fetch centers" });
    }
  });

  app.post("/api/centers", async (req, res) => {
    try {
      const data = insertCenterSchema.parse(req.body);
      const center = await storage.createCenter(data);
      res.status(201).json(center);
    } catch (error) {
      console.error("Error creating center:", error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid center data", details: error.errors });
      } else {
        res.status(500).json({ error: "Failed to create center" });
      }
    }
  });

  app.delete("/api/centers/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await storage.deleteCenter(id);
      if (deleted) {
        res.status(204).send();
      } else {
        res.status(404).json({ error: "Center not found" });
      }
    } catch (error) {
      console.error("Error deleting center:", error);
      res.status(500).json({ error: "Failed to delete center" });
    }
  });

  // Get all employees
  app.get("/api/employees", async (req, res) => {
    try {
      const employees = await storage.getEmployees();
      res.json(employees);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch employees" });
    }
  });

  // Get employees by center
  app.get("/api/employees/center/:centerId", async (req, res) => {
    try {
      const { centerId } = req.params;
      const employees = await storage.getEmployeesByCenter(centerId);
      res.json(employees);
    } catch (error) {
      console.error("Error fetching employees by center:", error);
      res.status(500).json({ error: "Failed to fetch employees for center" });
    }
  });

  // Create employee
  app.post("/api/employees", async (req, res) => {
    try {
      const validatedData = insertEmployeeSchema.parse(req.body);
      const employee = await storage.createEmployee(validatedData);
      res.json(employee);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to create employee" });
      }
    }
  });

  // Delete employee
  app.delete("/api/employees/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await storage.deleteEmployee(id);
      
      if (!deleted) {
        res.status(404).json({ message: "Employee not found" });
        return;
      }
      
      res.json({ message: "Employee deleted successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete employee" });
    }
  });

  // Work Schedule routes
  
  // Get all work schedules
  app.get("/api/work-schedules", async (req, res) => {
    try {
      const schedules = await storage.getWorkSchedules();
      res.json(schedules);
    } catch (error) {
      console.error("Error fetching work schedules:", error);
      res.status(500).json({ error: "Failed to fetch work schedules" });
    }
  });

  // Get work schedules by center
  app.get("/api/work-schedules/center/:centerId", async (req, res) => {
    try {
      const { centerId } = req.params;
      const schedules = await storage.getWorkSchedulesByCenter(centerId);
      res.json(schedules);
    } catch (error) {
      console.error("Error fetching work schedules by center:", error);
      res.status(500).json({ error: "Failed to fetch work schedules for center" });
    }
  });

  // Get work schedules by employee
  app.get("/api/work-schedules/employee/:employeeId", async (req, res) => {
    try {
      const { employeeId } = req.params;
      const schedules = await storage.getWorkSchedulesByEmployee(employeeId);
      res.json(schedules);
    } catch (error) {
      console.error("Error fetching work schedules by employee:", error);
      res.status(500).json({ error: "Failed to fetch work schedules for employee" });
    }
  });

  // Create work schedule
  app.post("/api/work-schedules", async (req, res) => {
    try {
      const validatedData = insertWorkScheduleSchema.parse(req.body);
      const schedule = await storage.createWorkSchedule(validatedData);
      res.status(201).json(schedule);
    } catch (error) {
      console.error("Error creating work schedule:", error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid work schedule data", details: error.errors });
      } else {
        res.status(500).json({ error: "Failed to create work schedule" });
      }
    }
  });

  // Toggle employee work day
  app.post("/api/work-schedules/toggle", async (req, res) => {
    try {
      const { employeeId, centerId, date } = req.body;
      
      if (!employeeId || !centerId || !date) {
        res.status(400).json({ error: "employeeId, centerId, and date are required" });
        return;
      }

      const schedule = await storage.toggleEmployeeWorkDay(employeeId, centerId, new Date(date));
      res.json(schedule);
    } catch (error) {
      console.error("Error toggling work day:", error);
      res.status(500).json({ error: "Failed to toggle work day" });
    }
  });

  // Ensure employee work day is scheduled (always set to true)
  app.post("/api/work-schedules/ensure", async (req, res) => {
    try {
      const { employeeId, centerId, date } = req.body;
      
      if (!employeeId || !centerId || !date) {
        res.status(400).json({ error: "employeeId, centerId, and date are required" });
        return;
      }

      // Handle both ISO strings and YYYY-MM-DD format
      let parsedDate: Date;
      if (date.includes('T')) {
        // ISO string format
        parsedDate = new Date(date);
      } else {
        // YYYY-MM-DD format - parse without timezone conversion
        const [year, month, day] = date.split('-').map(Number);
        parsedDate = new Date(year, month - 1, day);
      }

      const schedule = await storage.ensureEmployeeWorkDay(employeeId, centerId, parsedDate);
      res.json(schedule);
    } catch (error) {
      console.error("Error ensuring work day:", error);
      res.status(500).json({ error: "Failed to ensure work day" });
    }
  });

  // Delete work schedule
  app.delete("/api/work-schedules/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await storage.deleteWorkSchedule(id);
      
      if (!deleted) {
        res.status(404).json({ error: "Work schedule not found" });
        return;
      }
      
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting work schedule:", error);
      res.status(500).json({ error: "Failed to delete work schedule" });
    }
  });

  // Delete all work schedules for a specific date (session deletion)
  app.delete("/api/work-schedules/session/:date", async (req, res) => {
    try {
      const { date } = req.params;
      const targetDate = new Date(date);
      
      if (isNaN(targetDate.getTime())) {
        res.status(400).json({ error: "Invalid date format" });
        return;
      }
      
      const deleted = await storage.deleteWorkSchedulesByDate(targetDate);
      res.json({ message: `Deleted ${deleted} work schedules for ${date}`, count: deleted });
    } catch (error) {
      console.error("Error deleting work schedules by date:", error);
      res.status(500).json({ error: "Failed to delete work schedules for date" });
    }
  });

  // Export time entries as CSV
  app.get("/api/time-entries/export", async (req, res) => {
    try {
      const { period } = req.query;
      const entries = await storage.getTimeEntries();
      
      let filteredEntries = entries;
      const now = new Date();
      
      if (period === 'week') {
        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        filteredEntries = entries.filter(entry => new Date(entry.checkInTime) >= weekAgo);
      } else if (period === 'month') {
        const monthAgo = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
        filteredEntries = entries.filter(entry => new Date(entry.checkInTime) >= monthAgo);
      }
      
      const csvHeader = "Date,Check In,Check Out,Duration,Note,Employees\n";
      const csvContent = filteredEntries.map(entry => {
        const checkIn = new Date(entry.checkInTime).toLocaleString();
        const checkOut = entry.checkOutTime ? new Date(entry.checkOutTime).toLocaleString() : "Active";
        const duration = entry.duration || "0:00:00";
        const note = entry.note || "";
        const employees = entry.employeeNames ? entry.employeeNames.join("; ") : "";
        return `"${checkIn}","${checkOut}","${duration}","${note}","${employees}"`;
      }).join("\n");
      
      const csv = csvHeader + csvContent;
      
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="time-entries-${period || 'all'}.csv"`);
      res.send(csv);
    } catch (error) {
      res.status(500).json({ message: "Failed to export time entries" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
