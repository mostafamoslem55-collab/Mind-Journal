import { Router, type IRouter } from "express";
import { db, doctorsTable, patientsTable, bookingsTable, reviewsTable } from "@workspace/db";
import { eq, sum, avg, sql, and } from "drizzle-orm";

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

router.get("/stats/doctor/:id/earnings", async (req, res): Promise<void> => {
  const doctorId = parseInt(req.params.id, 10);
  if (isNaN(doctorId)) { res.status(400).json({ error: "Invalid id" }); return; }

  const allBookings = await db
    .select({
      totalPi: bookingsTable.totalPi,
      status: bookingsTable.status,
      isPaid: bookingsTable.isPaid,
      sessionDate: bookingsTable.sessionDate,
      durationMinutes: bookingsTable.durationMinutes,
    })
    .from(bookingsTable)
    .where(and(eq(bookingsTable.doctorId, doctorId), eq(bookingsTable.isPaid, true)));

  const totalEarned = allBookings.reduce((s, b) => s + b.totalPi * 0.8, 0);
  const totalSessions = allBookings.length;
  const totalMinutes = allBookings.reduce((s, b) => s + b.durationMinutes, 0);

  // Build weekly buckets (last 8 weeks)
  const weekMap: Record<string, number> = {};
  for (let i = 7; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i * 7);
    const key = `W${d.getMonth() + 1}/${d.getDate()}`;
    weekMap[key] = 0;
  }
  allBookings.forEach(b => {
    const d = new Date(b.sessionDate);
    const weekStart = new Date(d);
    weekStart.setDate(d.getDate() - d.getDay());
    const key = `W${weekStart.getMonth() + 1}/${weekStart.getDate()}`;
    if (key in weekMap) weekMap[key] += b.totalPi * 0.8;
  });

  const weekly = Object.entries(weekMap).map(([week, earned]) => ({ week, earned: parseFloat(earned.toFixed(2)) }));

  res.json({ totalEarned: parseFloat(totalEarned.toFixed(2)), totalSessions, totalMinutes, weekly });
});

export default router;
