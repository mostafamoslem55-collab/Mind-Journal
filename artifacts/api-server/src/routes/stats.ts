import { Router, type IRouter } from "express";
import { db, doctorsTable, patientsTable, bookingsTable, reviewsTable } from "@workspace/db";
import { eq, sum, avg, sql } from "drizzle-orm";

const router: IRouter = Router();

router.get("/stats/overview", async (_req, res): Promise<void> => {
  const [doctorCount] = await db.select({ count: sql<number>`cast(count(*) as int)` }).from(doctorsTable);
  const [patientCount] = await db.select({ count: sql<number>`cast(count(*) as int)` }).from(patientsTable);
  const [bookingCount] = await db.select({ count: sql<number>`cast(count(*) as int)` }).from(bookingsTable);
  const [completedCount] = await db
    .select({ count: sql<number>`cast(count(*) as int)` })
    .from(bookingsTable)
    .where(eq(bookingsTable.status, "completed"));
  const [piSum] = await db
    .select({ total: sum(bookingsTable.totalPi) })
    .from(bookingsTable)
    .where(eq(bookingsTable.isPaid, true));
  const [ratingAvg] = await db.select({ avg: avg(reviewsTable.rating) }).from(reviewsTable);

  res.json({
    totalDoctors: doctorCount?.count ?? 0,
    totalPatients: patientCount?.count ?? 0,
    totalBookings: bookingCount?.count ?? 0,
    completedConsultations: completedCount?.count ?? 0,
    totalPiEarned: parseFloat(String(piSum?.total ?? 0)),
    avgRating: parseFloat(String(ratingAvg?.avg ?? 0)) || 0,
  });
});

router.get("/stats/top-doctors", async (_req, res): Promise<void> => {
  const doctors = await db
    .select()
    .from(doctorsTable)
    .orderBy(sql`${doctorsTable.rating} desc`)
    .limit(5);
  res.json(doctors);
});

export default router;
