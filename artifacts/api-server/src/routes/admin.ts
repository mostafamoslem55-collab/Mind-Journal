import { Router, type IRouter } from "express";
import { eq, desc, sql } from "drizzle-orm";
import { db, doctorsTable, bookingsTable, patientsTable, reviewsTable } from "@workspace/db";
import { serializeDates } from "../lib/serialize";

const router: IRouter = Router();

router.get("/admin/doctors", async (_req, res): Promise<void> => {
  const doctors = await db.select().from(doctorsTable).orderBy(desc(doctorsTable.createdAt));
  res.json(serializeDates(doctors));
});

router.patch("/admin/doctors/:id/verify", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  const parsed = req.body as { isVerified: boolean };
  const [doctor] = await db
    .update(doctorsTable)
    .set({ isVerified: !!parsed.isVerified })
    .where(eq(doctorsTable.id, id))
    .returning();
  if (!doctor) { res.status(404).json({ error: "Doctor not found" }); return; }
  res.json(serializeDates(doctor));
});

router.get("/admin/bookings", async (_req, res): Promise<void> => {
  const rows = await db
    .select({
      id: bookingsTable.id,
      doctorId: bookingsTable.doctorId,
      patientId: bookingsTable.patientId,
      sessionDate: bookingsTable.sessionDate,
      durationMinutes: bookingsTable.durationMinutes,
      sessionType: bookingsTable.sessionType,
      status: bookingsTable.status,
      totalPi: bookingsTable.totalPi,
      isPaid: bookingsTable.isPaid,
      createdAt: bookingsTable.createdAt,
      doctorName: doctorsTable.name,
      patientName: patientsTable.name,
    })
    .from(bookingsTable)
    .leftJoin(doctorsTable, eq(bookingsTable.doctorId, doctorsTable.id))
    .leftJoin(patientsTable, eq(bookingsTable.patientId, patientsTable.id))
    .orderBy(desc(bookingsTable.createdAt))
    .limit(100);
  res.json(serializeDates(rows));
});

router.get("/admin/stats", async (_req, res): Promise<void> => {
  const [doctorCount] = await db.select({ count: sql<number>`cast(count(*) as int)` }).from(doctorsTable);
  const [verifiedCount] = await db.select({ count: sql<number>`cast(count(*) as int)` }).from(doctorsTable).where(eq(doctorsTable.isVerified, true));
  const [patientCount] = await db.select({ count: sql<number>`cast(count(*) as int)` }).from(patientsTable);
  const [bookingCount] = await db.select({ count: sql<number>`cast(count(*) as int)` }).from(bookingsTable);
  const [completedCount] = await db.select({ count: sql<number>`cast(count(*) as int)` }).from(bookingsTable).where(eq(bookingsTable.status, "completed"));
  const [paidCount] = await db.select({ count: sql<number>`cast(count(*) as int)` }).from(bookingsTable).where(eq(bookingsTable.isPaid, true));
  const [reviewCount] = await db.select({ count: sql<number>`cast(count(*) as int)` }).from(reviewsTable);

  res.json({
    totalDoctors: doctorCount?.count ?? 0,
    verifiedDoctors: verifiedCount?.count ?? 0,
    totalPatients: patientCount?.count ?? 0,
    totalBookings: bookingCount?.count ?? 0,
    completedBookings: completedCount?.count ?? 0,
    paidBookings: paidCount?.count ?? 0,
    totalReviews: reviewCount?.count ?? 0,
  });
});

export default router;
