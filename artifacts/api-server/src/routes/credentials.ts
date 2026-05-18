import { Router } from "express";
import { db, doctorCredentialsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { serializeDates } from "../lib/serialize";

const router = Router();

// Submit a credential document
router.post("/doctors/:id/credentials", async (req, res): Promise<void> => {
  const doctorId = parseInt(req.params.id, 10);
  if (isNaN(doctorId)) { res.status(400).json({ error: "Invalid id" }); return; }

  const { documentType, documentName, documentUrl } = req.body as Record<string, string>;
  if (!documentType || !documentName || !documentUrl) {
    res.status(400).json({ error: "documentType, documentName, documentUrl required" });
    return;
  }

  const [row] = await db.insert(doctorCredentialsTable).values({
    doctorId, documentType, documentName, documentUrl, status: "pending",
  }).returning();

  res.status(201).json(serializeDates(row));
});

// Get credentials for a doctor
router.get("/doctors/:id/credentials", async (req, res): Promise<void> => {
  const doctorId = parseInt(req.params.id, 10);
  if (isNaN(doctorId)) { res.status(400).json({ error: "Invalid id" }); return; }

  const rows = await db.select().from(doctorCredentialsTable)
    .where(eq(doctorCredentialsTable.doctorId, doctorId))
    .orderBy(desc(doctorCredentialsTable.submittedAt));

  res.json(serializeDates(rows));
});

// Admin: get all credentials (optionally filter by status)
router.get("/admin/credentials", async (req, res): Promise<void> => {
  const rows = await db.select().from(doctorCredentialsTable)
    .orderBy(desc(doctorCredentialsTable.submittedAt));
  res.json(serializeDates(rows));
});

// Admin: review a credential (approve / reject)
router.patch("/admin/credentials/:id", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const { status, reviewNotes } = req.body as { status?: string; reviewNotes?: string };
  if (!status || !["approved", "rejected"].includes(status)) {
    res.status(400).json({ error: "status must be approved or rejected" });
    return;
  }

  const [updated] = await db.update(doctorCredentialsTable)
    .set({ status, reviewNotes: reviewNotes ?? null, reviewedAt: new Date() })
    .where(eq(doctorCredentialsTable.id, id))
    .returning();

  if (!updated) { res.status(404).json({ error: "Credential not found" }); return; }
  res.json(serializeDates(updated));
});

export default router;
