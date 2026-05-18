import { pgTable, serial, integer, text, real, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const bookingsTable = pgTable("bookings", {
  id: serial("id").primaryKey(),
  doctorId: integer("doctor_id").notNull(),
  patientId: integer("patient_id").notNull(),
  sessionDate: timestamp("session_date", { withTimezone: true }).notNull(),
  durationMinutes: integer("duration_minutes").notNull(),
  sessionType: text("session_type").notNull().default("chat"),
  status: text("status").notNull().default("pending"),
  totalPi: real("total_pi").notNull(),
  isPaid: boolean("is_paid").notNull().default(false),
  paymentTxId: text("payment_tx_id"),
  notes: text("notes"),
  consultationNotes: text("consultation_notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertBookingSchema = createInsertSchema(bookingsTable).omit({ id: true, createdAt: true, isPaid: true, status: true });
export type InsertBooking = z.infer<typeof insertBookingSchema>;
export type Booking = typeof bookingsTable.$inferSelect;
