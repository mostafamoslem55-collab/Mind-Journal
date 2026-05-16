import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, doctorAvailabilityTable, bookingsTable } from "@workspace/db";
import {
  GetDoctorAvailabilityParams,
  AddDoctorAvailabilityParams,
  AddDoctorAvailabilityBody,
  DeleteDoctorAvailabilityParams,
  FetchDoctorBookedSlotsParams,
} from "@workspace/api-zod";
import { serializeDates } from "../lib/serialize";

const router: IRouter = Router();

router.get("/doctors/:id/availability", async (req, res): Promise<void> => {
  const params = GetDoctorAvailabilityParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
  const slots = await db
    .select()
    .from(doctorAvailabilityTable)
    .where(and(eq(doctorAvailabilityTable.doctorId, params.data.id), eq(doctorAvailabilityTable.isActive, true)))
    .orderBy(doctorAvailabilityTable.dayOfWeek, doctorAvailabilityTable.startTime);
  res.json(serializeDates(slots));
});

router.post("/doctors/:id/availability", async (req, res): Promise<void> => {
  const params = AddDoctorAvailabilityParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
  const parsed = AddDoctorAvailabilityBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const [slot] = await db
    .insert(doctorAvailabilityTable)
    .values({ ...parsed.data, doctorId: params.data.id })
    .returning();
  res.status(201).json(serializeDates(slot));
});

router.delete("/doctors/:id/availability/:slotId", async (req, res): Promise<void> => {
  const params = DeleteDoctorAvailabilityParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
  await db
    .delete(doctorAvailabilityTable)
    .where(and(eq(doctorAvailabilityTable.id, params.data.slotId), eq(doctorAvailabilityTable.doctorId, params.data.id)));
  res.status(204).end();
});

router.get("/doctors/:id/booked-slots/:date", async (req, res): Promise<void> => {
  const params = FetchDoctorBookedSlotsParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
  const dateStart = new Date(`${params.data.date}T00:00:00Z`);
  const dateEnd = new Date(`${params.data.date}T23:59:59Z`);
  const bookings = await db
    .select({ sessionDate: bookingsTable.sessionDate, durationMinutes: bookingsTable.durationMinutes })
    .from(bookingsTable)
    .where(and(eq(bookingsTable.doctorId, params.data.id), eq(bookingsTable.status, "paid")));
  const bookedTimes = bookings
    .filter(b => {
      const d = new Date(b.sessionDate);
      return d >= dateStart && d <= dateEnd;
    })
    .map(b => {
      const d = new Date(b.sessionDate);
      return `${d.getUTCHours().toString().padStart(2, "0")}:${d.getUTCMinutes().toString().padStart(2, "0")}`;
    });
  res.json(bookedTimes);
});

export default router;
