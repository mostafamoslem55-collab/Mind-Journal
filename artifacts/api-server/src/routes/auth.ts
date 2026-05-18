import { Router } from "express";
import { db, patientsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

// POST /api/auth/pi — exchange Pi UID for internal patient record
// Called after Pi.authenticate() succeeds on the frontend
router.post("/auth/pi", async (req, res): Promise<void> => {
  const { uid, username } = req.body as { uid?: string; username?: string };
  if (!uid || !username) {
    res.status(400).json({ error: "uid and username required" });
    return;
  }

  // Find patient by piUid
  const [existing] = await db
    .select()
    .from(patientsTable)
    .where(eq((patientsTable as any).piUid as any, uid));

  if (existing) {
    res.json({ patientId: existing.id, name: existing.name, isNew: false });
    return;
  }

  // Create new patient record linked to Pi identity
  const [created] = await db
    .insert(patientsTable)
    .values({
      name: username,
      nameAr: username,
      email: `${uid}@pi.network`,
      phone: "",
      piUid: uid,
    } as any)
    .returning();

  res.status(201).json({ patientId: created.id, name: created.name, isNew: true });
});

export default router;
