import { Router } from "express";
import { Op } from "sequelize";
import { z } from "zod";
import { requireAuth } from "../middlewares/auth";
import { ExerciseAttempt, PronunciationAttempt, UserVocabularyProgress, Vocabulary } from "../models";
import { asyncHandler } from "../utils/asyncHandler";
import { findAccessibleVocabulary } from "../services/access";
import { ensureProgressForUser, nextReviewFromRating } from "../services/learning";

export const learningRouter = Router();

learningRouter.use(requireAuth);

learningRouter.get(
  "/due-today",
  asyncHandler(async (req, res) => {
    const user = (req as any).user;
    await ensureProgressForUser(user);
    const now = new Date();
    const data = await UserVocabularyProgress.findAll({
      where: {
        userId: user.get("id"),
        [Op.or]: [{ nextReviewAt: { [Op.lte]: now } }, { nextReviewAt: null }]
      },
      include: [{ model: Vocabulary, as: "vocabulary" }],
      order: [
        ["nextReviewAt", "ASC"],
        ["createdAt", "ASC"]
      ]
    });

    res.json({ data });
  })
);

learningRouter.post(
  "/review",
  asyncHandler(async (req, res) => {
    const payload = z
      .object({
        vocabularyId: z.number(),
        rating: z.enum(["forgot", "hard", "good", "easy", "very_easy"])
      })
      .parse(req.body);

    const user = (req as any).user;
    await findAccessibleVocabulary(user, payload.vocabularyId);
    const [progress] = await UserVocabularyProgress.findOrCreate({
      where: { userId: user.get("id"), vocabularyId: payload.vocabularyId },
      defaults: { userId: user.get("id"), vocabularyId: payload.vocabularyId, status: "new" }
    });

    await progress.update(nextReviewFromRating(payload.rating, progress));
    const updated = await UserVocabularyProgress.findByPk(Number(progress.get("id")), {
      include: [{ model: Vocabulary, as: "vocabulary" }]
    });
    res.json({ data: updated });
  })
);

learningRouter.get(
  "/progress",
  asyncHandler(async (req, res) => {
    const user = (req as any).user;
    await ensureProgressForUser(user);
    const data = await UserVocabularyProgress.findAll({
      where: { userId: user.get("id") },
      include: [{ model: Vocabulary, as: "vocabulary" }],
      order: [["updatedAt", "DESC"]]
    });
    res.json({ data });
  })
);

learningRouter.get(
  "/stats",
  asyncHandler(async (req, res) => {
    const user = (req as any).user;
    await ensureProgressForUser(user);
    const userId = user.get("id");
    const now = new Date();
    const progress = await UserVocabularyProgress.findAll({
      where: { userId },
      include: [{ model: Vocabulary, as: "vocabulary" }]
    });
    const attempts = await ExerciseAttempt.findAll({ where: { userId } });
    const pronunciation = await PronunciationAttempt.findAll({ where: { userId } });

    const dueToday = progress.filter((item) => {
      const next = item.get("nextReviewAt") as Date | null;
      return !next || next <= now;
    }).length;
    const learned = progress.filter((item) => item.get("status") !== "new").length;
    const mastered = progress.filter((item) => item.get("status") === "mastered").length;
    const avgPronunciation = pronunciation.length
      ? Math.round(pronunciation.reduce((sum, item) => sum + Number(item.get("score") ?? 0), 0) / pronunciation.length)
      : 0;
    const correctAttempts = attempts.filter((item) => item.get("isCorrect")).length;

    const topicMap = new Map<string, { topic: string; total: number; mastered: number }>();
    progress.forEach((item) => {
      const vocabulary = item.get("vocabulary") as any;
      const topic = vocabulary?.topic ?? vocabulary?.get?.("topic") ?? "General";
      const current = topicMap.get(topic) ?? { topic, total: 0, mastered: 0 };
      current.total += 1;
      if (item.get("status") === "mastered") current.mastered += 1;
      topicMap.set(topic, current);
    });

    res.json({
      data: {
        totalWords: progress.length,
        learnedWords: learned,
        dueToday,
        masteredWords: mastered,
        streakDays: learned > 0 ? 1 : 0,
        averagePronunciation: avgPronunciation,
        exercisesDone: attempts.length,
        correctRate: attempts.length ? Math.round((correctAttempts / attempts.length) * 100) : 0,
        topicProgress: [...topicMap.values()]
      }
    });
  })
);
