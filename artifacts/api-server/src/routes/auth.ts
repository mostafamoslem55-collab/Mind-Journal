import { Router } from "express";
import { db, patientsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

// POST /api/auth/pi
// Frontend sends the Pi access token; we validate it with Pi's own API
// before finding/creating a patient record. No Pi API key needed for /v2/me.
router.post("/auth/pi", async (req, res): Promise<void> => {
  const { accessToken } = req.body as { accessToken?: string };

  if (!accessToken) {
    res.status(400).json({ error: "accessToken is required" });
    return;
  }

  // Validate the access token by calling Pi Network's identity endpoint
  let piUid: string;
  let piUsername: string;
  try {
    const piRes = await fetch("https://api.minepi.com/v2/me", {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    if (!piRes.ok) {
      res.status(401).json({ error: "Invalid Pi access token" });
      return;
    }

    const piData = (await piRes.json()) as { uid: string; username: string };
    piUid      = piData.uid;
    piUsername = piData.username;
  } catch {
    res.status(502).json({ error: "Could not reach Pi Network API" });
    return;
  }

  // Look up existing patient by Pi UID
  const [existing] = await db
    .select()
    .from(patientsTable)
    .where(eq((patientsTable as any).piUid, piUid));

  if (existing) {
    res.json({ patientId: existing.id, name: existing.name, isNew: false });
    return;
  }

  // First-time sign-in — create a patient record linked to this Pi identity
  const [created] = await db
    .insert(patientsTable)
    .values({
      name:    piUsername,
      nameAr:  piUsername,
      email:   `${piUid}@pi.network`,
      phone:   "",
      piUid,
    } as any)
    .returning();

  res.status(201).json({ patientId: created.id, name: created.name, isNew: true });
});

export default router;
