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
import { anthropic } from "@workspace/integrations-anthropic-ai";

const router: IRouter = Router();

async function translateText(text: string, targetLang: string): Promise<string> {
  try {
    const sourceLang = targetLang === "ar" ? "English" : "Arabic";
    const targetLangName = targetLang === "ar" ? "Arabic" : "English";
    const response = await anthropic.messages.create({
      model: "claude-haiku-4-5",
      max_tokens: 8192,
      messages: [{
        role: "user",
        content: `Translate the following ${sourceLang} medical text to ${targetLangName}. Return ONLY the translated text with no explanations, preamble, or quotation marks:\n\n${text}`,
      }],
    });
    const block = response.content[0];
    return block.type === "text" ? block.text.trim() : text;
  } catch {
    return `[${targetLang.toUpperCase()}] ${text}`;
  }
}

router.get("/consultations/:bookingId", async (req, res): Promise<void> => {
  const params = GetConsultationParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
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
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
  const messages = await db
    .select()
    .from(messagesTable)
    .where(eq(messagesTable.bookingId, params.data.bookingId))
    .orderBy(messagesTable.createdAt);
  res.json(serializeDates(messages));
});

router.post("/consultations/:bookingId/messages", async (req, res): Promise<void> => {
  const params = SendMessageParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
  const parsed = SendMessageBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  const { text, translateTo } = parsed.data;
  let translatedText: string | null = null;
  if (translateTo) {
    translatedText = await translateText(text, translateTo);
  }

  const [message] = await db
    .insert(messagesTable)
    .values({
      bookingId: params.data.bookingId,
      senderRole: parsed.data.senderRole,
      senderName: parsed.data.senderName,
      text,
      translatedText,
    })
    .returning();
  res.status(201).json(serializeDates(message));
});

export default router;
