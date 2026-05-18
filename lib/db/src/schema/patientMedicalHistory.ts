import { pgTable, serial, integer, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const patientMedicalHistoryTable = pgTable("patient_medical_history", {
  id: serial("id").primaryKey(),
  patientId: integer("patient_id").notNull().unique(),
  bloodType: text("blood_type"),
  allergies: text("allergies"),
  chronicConditions: text("chronic_conditions"),
  currentMedications: text("current_medications"),
  surgicalHistory: text("surgical_history"),
  familyHistory: text("family_history"),
  smokingStatus: text("smoking_status"),
  notes: text("notes"),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertPatientMedicalHistorySchema = createInsertSchema(patientMedicalHistoryTable).omit({ id: true, updatedAt: true });
export type InsertPatientMedicalHistory = z.infer<typeof insertPatientMedicalHistorySchema>;
export type PatientMedicalHistory = typeof patientMedicalHistoryTable.$inferSelect;
