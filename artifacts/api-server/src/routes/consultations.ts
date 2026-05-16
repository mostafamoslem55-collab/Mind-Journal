import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, consultationsTable, messagesTable } from "@workspace/db";
import {
  GetConsultationParams,
  ListMessagesParams,
  SendMessageParams,
  SendMessageBody,
} from "@workspace/api-zod";
import { serializeDates } from "../lib/serialize";

const router: IRouter = Router();

router.get("/consultations/:bookingId", async (req, res): Promise<void> => {
  const params = GetConsultationParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [consultation] = await db
    .select()
    .from(consultationsTable)
    .where(eq(consultationsTable.bookingId, params.data.bookingId));
  if (!consultation) {
    const [created] = await db
      .insert(consultationsTable)
      .values({ bookingId: params.data.bookingId, status: "waiting", startedAt: new Date() })
      .returning();
    res.json(serializeDates(created));
    return;
  }
  res.json(serializeDates(consultation));
});

router.get("/consultations/:bookingId/messages", async (req, res): Promise<void> => {
  const params = ListMessagesParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const messages = await db
    .select()
    .from(messagesTable)
    .where(eq(messagesTable.bookingId, params.data.bookingId))
    .orderBy(messagesTable.createdAt);
  res.json(serializeDates(messages));
});

router.post("/consultations/:bookingId/messages", async (req, res): Promise<void> => {
  const params = SendMessageParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = SendMessageBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  let translatedText: string | undefined;
  const { text, translateTo } = parsed.data;
  if (translateTo === "ar") {
    translatedText = `[AR] ${text}`;
  } else if (translateTo === "en") {
    translatedText = `[EN] ${text}`;
  }

  const [message] = await db
    .insert(messagesTable)
    .values({
      bookingId: params.data.bookingId,
      senderRole: parsed.data.senderRole,
      senderName: parsed.data.senderName,
      text,
      translatedText: translatedText ?? null,
    })
    .returning();
  res.status(201).json(serializeDates(message));
});

export default router;
