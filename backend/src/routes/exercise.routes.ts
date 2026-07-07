import { Router } from "express";
import { z } from "zod";
import { requireAuth } from "../middlewares/auth";
import { Exercise, ExerciseAttempt, GrammarLesson, Vocabulary } from "../models";
import { asyncHandler } from "../utils/asyncHandler";
import { normalizeText } from "../utils/scoring";
import { HttpError } from "../utils/httpError";

export const exerciseRouter = Router();

exerciseRouter.use(requireAuth);

exerciseRouter.get(
  "/",
  asyncHandler(async (_req, res) => {
    const data = await Exercise.findAll({
      include: [
        { model: GrammarLesson, as: "grammarLesson" },
        { model: Vocabulary, as: "vocabulary" }
      ],
      order: [["createdAt", "DESC"]]
    });
    res.json({ data });
  })
);

exerciseRouter.post(
  "/submit",
  asyncHandler(async (req, res) => {
    const payload = z
      .object({
        exerciseId: z.number(),
        answer: z.string()
      })
      .parse(req.body);
    const exercise = await Exercise.findByPk(payload.exerciseId);
    if (!exercise) throw new HttpError(404, "Không tìm thấy bài tập.");

    const isCorrect = normalizeText(payload.answer) === normalizeText(String(exercise.get("correctAnswer")));
    const attempt = await ExerciseAttempt.create({
      userId: (req as any).user.get("id"),
      exerciseId: exercise.get("id"),
      answer: payload.answer,
      isCorrect
    });

    res.json({
      data: {
        attempt,
        isCorrect,
        correctAnswer: exercise.get("correctAnswer"),
        explanation: exercise.get("explanation")
      }
    });
  })
);

exerciseRouter.get(
  "/history",
  asyncHandler(async (req, res) => {
    const data = await ExerciseAttempt.findAll({
      where: { userId: (req as any).user.get("id") },
      include: [{ model: Exercise, as: "exercise" }],
      order: [["createdAt", "DESC"]]
    });
    res.json({ data });
  })
);
