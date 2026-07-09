import { Router } from "express";
import { z } from "zod";
import { requireAuth } from "../middlewares/auth";
import { asyncHandler } from "../utils/asyncHandler";
import {
  explainWordOrSentence,
  generateCardFromWord,
  checkGrammar,
  generateChatResponse,
  ensureModelExists,
  synthesizeGrammarCard
} from "../services/ai";
import { env } from "../config/env";

export const aiRouter = Router();

// Secure all AI routes
aiRouter.use(requireAuth);

/**
 * GET /api/ai/status
 * Check connection to Ollama and status of the configured model
 */
aiRouter.get(
  "/status",
  asyncHandler(async (_req, res) => {
    try {
      await ensureModelExists();
      res.json({
        status: "connected",
        model: env.ollama.model,
        host: env.ollama.host
      });
    } catch (error: any) {
      res.json({
        status: "error",
        model: env.ollama.model,
        host: env.ollama.host,
        error: error.message
      });
    }
  })
);

/**
 * POST /api/ai/explain
 * Explain a word, phrase, or sentence in Vietnamese
 */
aiRouter.post(
  "/explain",
  asyncHandler(async (req, res) => {
    const schema = z.object({
      text: z.string().min(1, "Văn bản tìm kiếm không được để trống")
    });

    const { text } = schema.parse(req.body);
    const result = await explainWordOrSentence(text);
    res.json({ data: result });
  })
);

/**
 * POST /api/ai/generate-card
 * Generate a card's fields from a single word/phrase
 */
aiRouter.post(
  "/generate-card",
  asyncHandler(async (req, res) => {
    const schema = z.object({
      word: z.string().min(1, "Từ/cụm từ không được để trống"),
      topic: z.string().optional()
    });

    const { word, topic } = schema.parse(req.body);
    const result = await generateCardFromWord(word, topic);
    res.json({ data: result });
  })
);

/**
 * POST /api/ai/check-grammar
 * Review writing for grammar/spelling errors
 */
aiRouter.post(
  "/check-grammar",
  asyncHandler(async (req, res) => {
    const schema = z.object({
      text: z.string().min(1, "Nội dung kiểm tra không được để trống")
    });

    const { text } = schema.parse(req.body);
    const result = await checkGrammar(text);
    res.json({ data: result });
  })
);

/**
 * POST /api/ai/chat
 * Carry out a conversation turn with the English AI partner
 */
aiRouter.post(
  "/chat",
  asyncHandler(async (req, res) => {
    const messageSchema = z.object({
      role: z.enum(["user", "assistant"]),
      content: z.string().min(1)
    });
    const schema = z.object({
      messages: z.array(messageSchema).min(1, "Lịch sử tin nhắn không được để trống")
    });

    const { messages } = schema.parse(req.body);
    const result = await generateChatResponse(messages as Array<{ role: "user" | "assistant"; content: string }>);
    res.json({ data: result });
  })
);

/**
 * POST /api/ai/synthesize-grammar
 * Synthesize and format raw grammar information into a structured card.
 */
aiRouter.post(
  "/synthesize-grammar",
  asyncHandler(async (req, res) => {
    const schema = z.object({
      topic: z.string().min(1, "Chủ đề ngữ pháp không được để trống"),
      formula: z.string().optional(),
      explanation: z.string().optional(),
      examples: z.string().optional(),
      usageNote: z.string().optional()
    });

    const { topic, formula, explanation, examples, usageNote } = schema.parse(req.body);
    const result = await synthesizeGrammarCard({ topic, formula, explanation, examples, usageNote });
    res.json({ data: result });
  })
);

