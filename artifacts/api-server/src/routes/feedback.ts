import { Router } from "express";
import { db, feedbackTable, insertFeedbackSchema } from "@workspace/db";
import { desc } from "drizzle-orm";

const router = Router();

router.post("/feedback", async (req, res): Promise<void> => {
  const parsed = insertFeedbackSchema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error }); return; }
  const [row] = await db.insert(feedbackTable).values(parsed.data).returning();
  res.status(201).json(row);
});

router.get("/feedback", async (_req, res) => {
  const rows = await db.select().from(feedbackTable).orderBy(desc(feedbackTable.createdAt)).limit(200);
  res.json(rows);
});

export default router;
