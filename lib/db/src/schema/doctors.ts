import { pgTable, serial, text, real, boolean, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const doctorsTable = pgTable("doctors", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  nameAr: text("name_ar").notNull(),
  specialty: text("specialty").notNull(),
  specialtyAr: text("specialty_ar").notNull(),
  piRatePerMinute: real("pi_rate_per_minute").notNull(),
  isAvailable: boolean("is_available").notNull().default(true),
  isVerified: boolean("is_verified").notNull().default(false),
  rating: real("rating").notNull().default(0),
  reviewCount: integer("review_count").notNull().default(0),
  bio: text("bio").notNull().default(""),
  bioAr: text("bio_ar").notNull().default(""),
  yearsExperience: integer("years_experience").notNull().default(0),
  avatarUrl: text("avatar_url"),
  languages: text("languages").notNull().default(""),
  videoIntroUrl: text("video_intro_url"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertDoctorSchema = createInsertSchema(doctorsTable).omit({ id: true, createdAt: true, rating: true, reviewCount: true });
export type InsertDoctor = z.infer<typeof insertDoctorSchema>;
export type Doctor = typeof doctorsTable.$inferSelect;
