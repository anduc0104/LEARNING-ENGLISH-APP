import { Router } from "express";
import { z } from "zod";
import { requireAuth } from "../middlewares/auth";
import { PronunciationAttempt, Vocabulary } from "../models";
import { asyncHandler } from "../utils/asyncHandler";
import { findAccessibleVocabulary } from "../services/access";
import { pronunciationScore } from "../utils/scoring";

export const pronunciationRouter = Router();

pronunciationRouter.use(requireAuth);

pronunciationRouter.post(
  "/attempt",
  asyncHandler(async (req, res) => {
    const payload = z
      .object({
        vocabularyId: z.number(),
        recognizedText: z.string().min(1),
        audioUrl: z.string().optional().nullable()
      })
      .parse(req.body);
    const vocabulary = await findAccessibleVocabulary((req as any).user, payload.vocabularyId);
    const score = pronunciationScore(String(vocabulary.get("word")), payload.recognizedText);
    const attempt = await PronunciationAttempt.create({
      userId: (req as any).user.get("id"),
      vocabularyId: payload.vocabularyId,
      recognizedText: payload.recognizedText,
      audioUrl: payload.audioUrl,
      score
    });

    res.status(201).json({
      data: {
        attempt,
        word: vocabulary.get("word"),
        recognizedText: payload.recognizedText,
        score,
        result: score >= 85 ? "Phát âm tốt" : score >= 60 ? "Hãy luyện thêm" : "Thử đọc lại chậm hơn"
      }
    });
  })
);

pronunciationRouter.get(
  "/history",
  asyncHandler(async (req, res) => {
    const data = await PronunciationAttempt.findAll({
      where: { userId: (req as any).user.get("id") },
      include: [{ model: Vocabulary, as: "vocabulary" }],
      order: [["createdAt", "DESC"]]
    });
    res.json({ data });
  })
);
