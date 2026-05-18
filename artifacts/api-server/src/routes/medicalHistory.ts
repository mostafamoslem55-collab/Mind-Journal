import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, patientMedicalHistoryTable } from "@workspace/db";
import { z } from "zod/v4";
import { serializeDates } from "../lib/serialize";

const router: IRouter = Router();

const UpsertMedicalHistoryBody = z.object({
  bloodType: z.string().optional(),
  allergies: z.string().optional(),
  chronicConditions: z.string().optional(),
  currentMedications: z.string().optional(),
  surgicalHistory: z.string().optional(),
  familyHistory: z.string().optional(),
  smokingStatus: z.string().optional(),
  notes: z.string().optional(),
});

router.get("/patients/:id/medical-history", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  const [record] = await db.select().from(patientMedicalHistoryTable).where(eq(patientMedicalHistoryTable.patientId, id));
  if (!record) { res.json(null); return; }
  res.json(serializeDates(record));
});

router.put("/patients/:id/medical-history", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  const parsed = UpsertMedicalHistoryBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  const existing = await db.select().from(patientMedicalHistoryTable).where(eq(patientMedicalHistoryTable.patientId, id));
  if (existing[0]) {
    const [updated] = await db
      .update(patientMedicalHistoryTable)
      .set({ ...parsed.data, updatedAt: new Date() })
      .where(eq(patientMedicalHistoryTable.patientId, id))
      .returning();
    res.json(serializeDates(updated));
  } else {
    const [created] = await db
      .insert(patientMedicalHistoryTable)
      .values({ patientId: id, ...parsed.data })
      .returning();
    res.status(201).json(serializeDates(created));
  }
});

export default router;
