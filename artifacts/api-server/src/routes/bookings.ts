import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, bookingsTable, doctorsTable, patientsTable, consultationsTable } from "@workspace/db";
import {
  CreateBookingBody,
  GetBookingParams,
  UpdateBookingParams,
  UpdateBookingBody,
  ListBookingsQueryParams,
  PayBookingParams,
  PayBookingBody,
} from "@workspace/api-zod";
import { serializeDates } from "../lib/serialize";

const router: IRouter = Router();

async function getBookingWithRelations(id: number) {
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
      paymentTxId: bookingsTable.paymentTxId,
      notes: bookingsTable.notes,
      createdAt: bookingsTable.createdAt,
      doctor: {
        id: doctorsTable.id,
        name: doctorsTable.name,
        nameAr: doctorsTable.nameAr,
        specialty: doctorsTable.specialty,
        specialtyAr: doctorsTable.specialtyAr,
        piRatePerMinute: doctorsTable.piRatePerMinute,
        isAvailable: doctorsTable.isAvailable,
        rating: doctorsTable.rating,
        reviewCount: doctorsTable.reviewCount,
        bio: doctorsTable.bio,
        bioAr: doctorsTable.bioAr,
        yearsExperience: doctorsTable.yearsExperience,
        avatarUrl: doctorsTable.avatarUrl,
        createdAt: doctorsTable.createdAt,
      },
      patient: {
        id: patientsTable.id,
        name: patientsTable.name,
        nameAr: patientsTable.nameAr,
        email: patientsTable.email,
        phone: patientsTable.phone,
        createdAt: patientsTable.createdAt,
      },
    })
    .from(bookingsTable)
    .leftJoin(doctorsTable, eq(bookingsTable.doctorId, doctorsTable.id))
    .leftJoin(patientsTable, eq(bookingsTable.patientId, patientsTable.id))
    .where(eq(bookingsTable.id, id));
  return rows[0] ?? null;
}

router.get("/bookings", async (req, res): Promise<void> => {
  const query = ListBookingsQueryParams.safeParse(req.query);
  let q = db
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
      paymentTxId: bookingsTable.paymentTxId,
      notes: bookingsTable.notes,
      createdAt: bookingsTable.createdAt,
    })
    .from(bookingsTable)
    .$dynamic();

  if (query.success) {
    const conditions = [];
    if (query.data.doctorId) conditions.push(eq(bookingsTable.doctorId, query.data.doctorId));
    if (query.data.status) conditions.push(eq(bookingsTable.status, query.data.status));
    if (conditions.length > 0) q = q.where(and(...conditions));
  }
  const bookings = await q.orderBy(bookingsTable.sessionDate);
  res.json(serializeDates(bookings));
});

router.post("/bookings", async (req, res): Promise<void> => {
  const parsed = CreateBookingBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [doctor] = await db.select().from(doctorsTable).where(eq(doctorsTable.id, parsed.data.doctorId));
  if (!doctor) {
    res.status(404).json({ error: "Doctor not found" });
    return;
  }
  const totalPi = doctor.piRatePerMinute * parsed.data.durationMinutes;
  const [booking] = await db
    .insert(bookingsTable)
    .values({ ...parsed.data, totalPi, sessionDate: new Date(parsed.data.sessionDate) })
    .returning();
  const full = await getBookingWithRelations(booking.id);
  res.status(201).json(serializeDates(full));
});

router.get("/bookings/:id", async (req, res): Promise<void> => {
  const params = GetBookingParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const booking = await getBookingWithRelations(params.data.id);
  if (!booking) {
    res.status(404).json({ error: "Booking not found" });
    return;
  }
  res.json(serializeDates(booking));
});

router.patch("/bookings/:id", async (req, res): Promise<void> => {
  const params = UpdateBookingParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateBookingBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [updated] = await db
    .update(bookingsTable)
    .set(parsed.data)
    .where(eq(bookingsTable.id, params.data.id))
    .returning();
  if (!updated) {
    res.status(404).json({ error: "Booking not found" });
    return;
  }
  const full = await getBookingWithRelations(updated.id);
  res.json(serializeDates(full));
});

router.patch("/bookings/:id/notes", async (req, res): Promise<void> => {
  const params = GetBookingParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
  const { consultationNotes } = req.body as { consultationNotes: string };
  const [updated] = await db
    .update(bookingsTable)
    .set({ consultationNotes })
    .where(eq(bookingsTable.id, params.data.id))
    .returning();
  if (!updated) { res.status(404).json({ error: "Booking not found" }); return; }
  res.json(serializeDates(updated));
});

router.post("/bookings/:id/pay", async (req, res): Promise<void> => {
  const params = PayBookingParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = PayBookingBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  // Approve the payment server-side with Pi Network API key
  const piApiKey = process.env.PI_NETWORK_API_KEY;
  if (piApiKey && parsed.data.piTxId) {
    try {
      await fetch(`https://api.minepi.com/v2/payments/${parsed.data.piTxId}/approve`, {
        method: "POST",
        headers: {
          Authorization: `Key ${piApiKey}`,
          "Content-Type": "application/json",
        },
      });
    } catch {
      // Log but don't block — payment record update continues
      req.log?.warn("Pi payment approve call failed");
    }
  }

  const [updated] = await db
    .update(bookingsTable)
    .set({ isPaid: true, status: "paid", paymentTxId: parsed.data.piTxId })
    .where(eq(bookingsTable.id, params.data.id))
    .returning();
  if (!updated) {
    res.status(404).json({ error: "Booking not found" });
    return;
  }
  const existing = await db
    .select()
    .from(consultationsTable)
    .where(eq(consultationsTable.bookingId, updated.id));
  if (!existing[0]) {
    await db.insert(consultationsTable).values({
      bookingId: updated.id,
      status: "waiting",
      startedAt: new Date(),
    });
  }
  const full = await getBookingWithRelations(updated.id);
  res.json({ success: true, booking: serializeDates(full) });
});

export default router;
