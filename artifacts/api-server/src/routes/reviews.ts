import { Router, type IRouter } from "express";
import { eq, avg } from "drizzle-orm";
import { db, reviewsTable, doctorsTable } from "@workspace/db";
import { CreateReviewBody } from "@workspace/api-zod";
import { serializeDates } from "../lib/serialize";
import { anthropic } from "@workspace/integrations-anthropic-ai";

const router: IRouter = Router();

async function translateToArabic(text: string): Promise<string | null> {
  if (!text?.trim()) return null;
  try {
    const response = await anthropic.messages.create({
      model: "claude-haiku-4-5",
      max_tokens: 1024,
      messages: [{
        role: "user",
        content: `Translate the following patient review from English to Arabic. Return ONLY the translated text with no explanations or quotation marks:\n\n${text}`,
      }],
    });
    const block = response.content[0];
    return block.type === "text" ? block.text.trim() : null;
  } catch {
    return null;
  }
}

router.get("/doctors/:id/reviews", async (req, res): Promise<void> => {
  const doctorId = parseInt(req.params.id ?? "0", 10);
  if (!doctorId) { res.status(400).json({ error: "Invalid doctor id" }); return; }
  const reviews = await db
    .select()
    .from(reviewsTable)
    .where(eq(reviewsTable.doctorId, doctorId))
    .orderBy(reviewsTable.createdAt);
  res.json(serializeDates(reviews));
});

router.post("/reviews", async (req, res): Promise<void> => {
  const parsed = CreateReviewBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  // Auto-translate comment to Arabic in parallel with insert
  const [commentAr] = await Promise.all([
    parsed.data.comment ? translateToArabic(parsed.data.comment) : Promise.resolve(null),
  ]);

  const [review] = await db
    .insert(reviewsTable)
    .values({ ...parsed.data, commentAr: commentAr ?? undefined })
    .returning();

  // Update doctor aggregate rating
  const [agg] = await db
    .select({ avg: avg(reviewsTable.rating), count: db.$count(reviewsTable, eq(reviewsTable.doctorId, parsed.data.doctorId)) })
    .from(reviewsTable)
    .where(eq(reviewsTable.doctorId, parsed.data.doctorId));

  if (agg?.avg != null) {
    await db
      .update(doctorsTable)
      .set({ rating: parseFloat(String(agg.avg)), reviewCount: Number(agg.count) })
      .where(eq(doctorsTable.id, parsed.data.doctorId));
  }

  res.status(201).json(serializeDates(review));
});

export default router;
