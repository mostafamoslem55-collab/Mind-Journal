import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, patientsTable, bookingsTable, doctorsTable } from "@workspace/db";
import {
  CreatePatientBody,
  GetPatientParams,
  GetPatientBookingsParams,
} from "@workspace/api-zod";
import { serializeDates } from "../lib/serialize";

const router: IRouter = Router();

router.post("/patients", async (req, res): Promise<void> => {
  const parsed = CreatePatientBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const existing = await db
    .select()
    .from(patientsTable)
    .where(eq(patientsTable.email, parsed.data.email));
  if (existing[0]) {
    res.status(201).json(serializeDates(existing[0]));
    return;
  }
  const [patient] = await db.insert(patientsTable).values(parsed.data).returning();
  res.status(201).json(serializeDates(patient));
});

router.get("/patients/:id", async (req, res): Promise<void> => {
  const params = GetPatientParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [patient] = await db
    .select()
    .from(patientsTable)
    .where(eq(patientsTable.id, params.data.id));
  if (!patient) {
    res.status(404).json({ error: "Patient not found" });
    return;
  }
  res.json(serializeDates(patient));
});

router.get("/patients/:id/bookings", async (req, res): Promise<void> => {
  const params = GetPatientBookingsParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const bookings = await db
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
    })
    .from(bookingsTable)
    .leftJoin(doctorsTable, eq(bookingsTable.doctorId, doctorsTable.id))
    .where(eq(bookingsTable.patientId, params.data.id))
    .orderBy(bookingsTable.sessionDate);
  res.json(serializeDates(bookings));
});

export default router;
