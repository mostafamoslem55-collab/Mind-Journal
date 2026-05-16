import { Router, type IRouter } from "express";
import { anthropic } from "@workspace/integrations-anthropic-ai";
import { TranslateTextBody, AiAssistBody } from "@workspace/api-zod";

const router: IRouter = Router();

router.post("/ai/translate", async (req, res): Promise<void> => {
  const parsed = TranslateTextBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  const { text, targetLang } = parsed.data;
  const sourceLang = targetLang === "ar" ? "English" : "Arabic";
  const targetLangName = targetLang === "ar" ? "Arabic" : "English";

  try {
    const response = await anthropic.messages.create({
      model: "claude-haiku-4-5",
      max_tokens: 8192,
      messages: [
        {
          role: "user",
          content: `Translate the following ${sourceLang} medical text to ${targetLangName}. Return ONLY the translated text with no explanations, preamble, or quotation marks:\n\n${text}`,
        },
      ],
    });

    const block = response.content[0];
    const translatedText = block.type === "text" ? block.text.trim() : text;
    const detectedLang = targetLang === "ar" ? "en" : "ar";

    res.json({ translatedText, detectedLang });
  } catch (err) {
    res.status(500).json({ error: "Translation failed" });
  }
});

router.post("/ai/assist", async (req, res): Promise<void> => {
  const parsed = AiAssistBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  const { question, patientContext, patientCountry } = parsed.data;

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  const systemPrompt = `You are an AI medical assistant helping a doctor during a telemedicine consultation. Your role is to provide concise, evidence-based information to support the doctor's decision-making. 

Guidelines:
- Provide practical clinical information only
- Always mention if guidelines differ by country/region
- Flag drug availability concerns when relevant
- Be concise but complete — doctors are busy
- Never diagnose; you are supporting the doctor's judgment
- Format responses with clear sections when appropriate
${patientCountry ? `- Patient is from: ${patientCountry}. Consider local drug availability and treatment guidelines.` : ""}
${patientContext ? `- Patient context: ${patientContext}` : ""}`;

  try {
    const stream = anthropic.messages.stream({
      model: "claude-sonnet-4-6",
      max_tokens: 8192,
      system: systemPrompt,
      messages: [{ role: "user", content: question }],
    });

    for await (const event of stream) {
      if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
        res.write(`data: ${JSON.stringify({ content: event.delta.text })}\n\n`);
      }
    }

    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    res.end();
  } catch (err) {
    res.write(`data: ${JSON.stringify({ error: "AI assistant unavailable" })}\n\n`);
    res.end();
  }
});

export default router;
