import { pgTable, serial, text, integer, timestamp } from "drizzle-orm/pg-core";

export const doctorCredentialsTable = pgTable("doctor_credentials", {
  id: serial("id").primaryKey(),
  doctorId: integer("doctor_id").notNull(),
  documentType: text("document_type").notNull(),
  documentName: text("document_name").notNull(),
  documentUrl: text("document_url").notNull(),
  status: text("status").notNull().default("pending"),
  reviewNotes: text("review_notes"),
  submittedAt: timestamp("submitted_at", { withTimezone: true }).notNull().defaultNow(),
  reviewedAt: timestamp("reviewed_at", { withTimezone: true }),
});

export type DoctorCredential = typeof doctorCredentialsTable.$inferSelect;
