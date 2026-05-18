import { pgTable, serial, text, integer, real, timestamp } from "drizzle-orm/pg-core";

export const referralsTable = pgTable("referrals", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(),
  referrerPatientId: integer("referrer_patient_id").notNull(),
  timesUsed: integer("times_used").notNull().default(0),
  piEarned: real("pi_earned").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type Referral = typeof referralsTable.$inferSelect;
