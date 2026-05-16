import { Router, type IRouter } from "express";
import { eq, avg } from "drizzle-orm";
import { db, reviewsTable, doctorsTable } from "@workspace/db";
import { CreateReviewBody } from "@workspace/api-zod";
import { serializeDates } from "../lib/serialize";

const router: IRouter = Router();

router.post("/reviews", async (req, res): Promise<void> => {
  const parsed = CreateReviewBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [review] = await db.insert(reviewsTable).values(parsed.data).returning();

  const [agg] = await db
    .select({ avg: avg(reviewsTable.rating), count: db.$count(reviewsTable, eq(reviewsTable.doctorId, parsed.data.doctorId)) })
    .from(reviewsTable)
    .where(eq(reviewsTable.doctorId, parsed.data.doctorId));

  if (agg?.avg != null) {
    await db
      .update(doctorsTable)
      .set({
        rating: parseFloat(String(agg.avg)),
        reviewCount: Number(agg.count),
      })
      .where(eq(doctorsTable.id, parsed.data.doctorId));
  }

  res.status(201).json(serializeDates(review));
});

export default router;
