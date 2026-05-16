import { Router, type IRouter } from "express";
import { eq, ilike, sql, or } from "drizzle-orm";
import { db, doctorsTable, reviewsTable } from "@workspace/db";
import {
  CreateDoctorBody,
  GetDoctorParams,
  UpdateDoctorParams,
  UpdateDoctorBody,
  ListDoctorsQueryParams,
  FetchDoctorSlotsParams,
  GetDoctorReviewsParams,
} from "@workspace/api-zod";
import { serializeDates } from "../lib/serialize";

const router: IRouter = Router();

router.get("/doctors", async (req, res): Promise<void> => {
  const query = ListDoctorsQueryParams.safeParse(req.query);
  let q = db.select().from(doctorsTable).$dynamic();
  if (query.success) {
    if (query.data.specialty) {
      q = q.where(eq(doctorsTable.specialty, query.data.specialty));
    } else if (query.data.search) {
      q = q.where(
        or(
          ilike(doctorsTable.name, `%${query.data.search}%`),
          ilike(doctorsTable.nameAr, `%${query.data.search}%`),
          ilike(doctorsTable.specialty, `%${query.data.search}%`)
        )
      );
    }
    if (query.data.available === true) {
      q = q.where(eq(doctorsTable.isAvailable, true));
    }
  }
  const doctors = await q.orderBy(doctorsTable.rating);
  res.json(serializeDates(doctors));
});

router.post("/doctors", async (req, res): Promise<void> => {
  const parsed = CreateDoctorBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [doctor] = await db.insert(doctorsTable).values(parsed.data).returning();
  res.status(201).json(serializeDates(doctor));
});

router.get("/doctors/specialties", async (_req, res): Promise<void> => {
  const rows = await db
    .select({
      specialty: doctorsTable.specialty,
      specialtyAr: doctorsTable.specialtyAr,
      count: sql<number>`cast(count(*) as int)`,
    })
    .from(doctorsTable)
    .groupBy(doctorsTable.specialty, doctorsTable.specialtyAr);
  res.json(rows);
});

router.get("/doctors/:id/slots", async (req, res): Promise<void> => {
  const params = FetchDoctorSlotsParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const slots = [];
  for (let h = 9; h < 18; h++) {
    for (const m of [0, 30]) {
      const hour = h.toString().padStart(2, "0");
      const min = m.toString().padStart(2, "0");
      slots.push({ time: `${hour}:${min}`, available: Math.random() > 0.3 });
    }
  }
  res.json(slots);
});

router.get("/doctors/:id/reviews", async (req, res): Promise<void> => {
  const params = GetDoctorReviewsParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const reviews = await db
    .select()
    .from(reviewsTable)
    .where(eq(reviewsTable.doctorId, params.data.id))
    .orderBy(reviewsTable.createdAt);
  res.json(serializeDates(reviews));
});

router.get("/doctors/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  const [doctor] = await db.select().from(doctorsTable).where(eq(doctorsTable.id, id));
  if (!doctor) {
    res.status(404).json({ error: "Doctor not found" });
    return;
  }
  res.json(serializeDates(doctor));
});

router.patch("/doctors/:id", async (req, res): Promise<void> => {
  const params = UpdateDoctorParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateDoctorBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [doctor] = await db
    .update(doctorsTable)
    .set(parsed.data)
    .where(eq(doctorsTable.id, params.data.id))
    .returning();
  if (!doctor) {
    res.status(404).json({ error: "Doctor not found" });
    return;
  }
  res.json(serializeDates(doctor));
});

export default router;
