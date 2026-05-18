import { Router } from "express";
import { db, referralsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { serializeDates } from "../lib/serialize";

const router = Router();

function generateCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return Array.from({ length: 8 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
}

// Get or create a referral code for a patient
router.get("/referrals/patient/:patientId", async (req, res): Promise<void> => {
  const patientId = parseInt(req.params.patientId, 10);
  if (isNaN(patientId)) { res.status(400).json({ error: "Invalid id" }); return; }

  const [existing] = await db.select().from(referralsTable)
    .where(eq(referralsTable.referrerPatientId, patientId));

  if (existing) { res.json(serializeDates(existing)); return; }

  // Create new code
  let code = generateCode();
  // Ensure uniqueness (simple retry)
  for (let i = 0; i < 5; i++) {
    const [conflict] = await db.select().from(referralsTable).where(eq(referralsTable.code, code));
    if (!conflict) break;
    code = generateCode();
  }

  const [created] = await db.insert(referralsTable)
    .values({ code, referrerPatientId: patientId })
    .returning();

  res.status(201).json(serializeDates(created));
});

// Track a referral code usage (called when a new patient registers via a referral link)
router.post("/referrals/use/:code", async (req, res): Promise<void> => {
  const { code } = req.params;
  const [referral] = await db.select().from(referralsTable).where(eq(referralsTable.code, code));
  if (!referral) { res.status(404).json({ error: "Invalid referral code" }); return; }

  const [updated] = await db.update(referralsTable)
    .set({ timesUsed: referral.timesUsed + 1, piEarned: referral.piEarned + 0.5 })
    .where(eq(referralsTable.code, code))
    .returning();

  res.json(serializeDates(updated));
});

export default router;
