import { Router } from "express";
import { Op } from "sequelize";
import { z } from "zod";
import { requireAuth } from "../middlewares/auth";
import { LearningProgress, LearningCard, Deck } from "../models";
import { asyncHandler } from "../utils/asyncHandler";
import { findAccessibleCard } from "../services/access";
import { ensureProgressForUser, nextReviewFromRating } from "../services/learning";
import { updateUserStreak, getCurrentStreak, getLocalDateString } from "../services/streak";
import { DAY_KEYS, getDailyGoalForDate, normalizeDailyGoalSchedule } from "../services/goals";

export const learningRouter = Router();

learningRouter.use(requireAuth);

const dailyGoalScheduleSchema = z.object(
  DAY_KEYS.reduce((shape, key) => {
    shape[key] = z.number().int().min(0).max(200).optional();
    return shape;
  }, {} as Record<(typeof DAY_KEYS)[number], z.ZodOptional<z.ZodNumber>>)
);

const getUserGoalData = (user: any) => {
  const timezone = user.get("timezone") || "Asia/Ho_Chi_Minh";
  const dailyGoalSchedule = normalizeDailyGoalSchedule(user.get("dailyGoalSchedule"));
  return {
    dailyGoalSchedule,
    todayNewCardGoal: getDailyGoalForDate(dailyGoalSchedule, new Date(), timezone)
  };
};

// Get cards due for review (due or overdue today)
learningRouter.get(
  "/due-today",
  asyncHandler(async (req, res) => {
    const user = (req as any).user;
    await ensureProgressForUser(user);
    const now = new Date();
    
    const data = await LearningProgress.findAll({
      where: {
        userId: user.get("id"),
        status: { [Op.ne]: "new" },
        [Op.or]: [
          { nextReview: { [Op.lte]: now } },
          { nextReview: null }
        ]
      },
      include: [{ 
        model: LearningCard, 
        as: "card",
        include: [{ model: Deck, as: "deck" }]
      }],
      order: [
        ["nextReview", "ASC"],
        ["createdAt", "ASC"]
      ]
    });

    res.json({ data });
  })
);

// Get new cards for learning
learningRouter.get(
  "/new-cards",
  asyncHandler(async (req, res) => {
    const user = (req as any).user;
    await ensureProgressForUser(user);
    const deckId = req.query.deckId ? Number(req.query.deckId) : null;

    const cardWhere: any = {};
    if (deckId) {
      cardWhere.deckId = deckId;
    }

    const data = await LearningProgress.findAll({
      where: {
        userId: user.get("id"),
        status: "new"
      },
      include: [{
        model: LearningCard,
        as: "card",
        where: cardWhere,
        include: [{ model: Deck, as: "deck" }]
      }],
      order: [["createdAt", "ASC"]]
    });

    res.json({ data });
  })
);

learningRouter.get(
  "/goals",
  asyncHandler(async (req, res) => {
    const user = (req as any).user;
    res.json({ data: getUserGoalData(user) });
  })
);

learningRouter.put(
  "/goals",
  asyncHandler(async (req, res) => {
    const user = (req as any).user;
    const payload = z
      .object({
        dailyGoalSchedule: dailyGoalScheduleSchema
      })
      .parse(req.body);

    const currentSchedule = normalizeDailyGoalSchedule(user.get("dailyGoalSchedule"));
    const nextSchedule = normalizeDailyGoalSchedule({
      ...currentSchedule,
      ...payload.dailyGoalSchedule
    });

    await user.update({ dailyGoalSchedule: nextSchedule });
    await user.reload();

    res.json({ data: getUserGoalData(user), user: user.toJSON() });
  })
);

// Post card review memory rating
learningRouter.post(
  "/review",
  asyncHandler(async (req, res) => {
    const payload = z
      .object({
        cardId: z.number(),
        rating: z.enum(["again", "hard", "good", "easy"])
      })
      .parse(req.body);

    const user = (req as any).user;
    await findAccessibleCard(user, payload.cardId);

    const [progress] = await LearningProgress.findOrCreate({
      where: { userId: user.get("id"), cardId: payload.cardId },
      defaults: {
        userId: user.get("id"),
        cardId: payload.cardId,
        status: "new",
        easeFactor: 2.5,
        interval: 0,
        repetitions: 0
      }
    });

    const isNewCardLearned = progress.get("status") === "new" && !progress.get("firstLearnedAt");
    const updates = nextReviewFromRating(payload.rating, progress);
    if (isNewCardLearned) {
      (updates as any).firstLearnedAt = updates.lastReviewed;
    }
    await progress.update(updates);

    // Update user streak on review activity
    await updateUserStreak(user);
    await user.reload();

    const updated = await LearningProgress.findByPk(Number(progress.get("id")), {
      include: [{ 
        model: LearningCard, 
        as: "card",
        include: [{ model: Deck, as: "deck" }]
      }]
    });

    res.json({ data: updated, user: user.toJSON(), isNewCardLearned });
  })
);

// Get all learning progress entries
learningRouter.get(
  "/progress",
  asyncHandler(async (req, res) => {
    const user = (req as any).user;
    await ensureProgressForUser(user);
    const data = await LearningProgress.findAll({
      where: { userId: user.get("id") },
      include: [{ 
        model: LearningCard, 
        as: "card",
        include: [{ model: Deck, as: "deck" }]
      }],
      order: [["updatedAt", "DESC"]]
    });
    res.json({ data });
  })
);

// Get learning stats
learningRouter.get(
  "/stats",
  asyncHandler(async (req, res) => {
    const user = (req as any).user;
    await ensureProgressForUser(user);
    const userId = user.get("id");
    const now = new Date();
    const streakInfo = getCurrentStreak(user);

    const progresses = await LearningProgress.findAll({
      where: { userId },
      include: [{ 
        model: LearningCard, 
        as: "card",
        include: [{ model: Deck, as: "deck" }]
      }]
    });

    const totalCards = progresses.length;
    const learnedCards = progresses.filter((p) => p.get("status") !== "new").length;
    const matureCards = progresses.filter((p) => p.get("status") === "mature").length;
    const dueToday = progresses.filter((p) => {
      const status = p.get("status");
      const next = p.get("nextReview") as Date | null;
      return status !== "new" && (!next || next <= now);
    }).length;

    // Calculate total reviews from sum of repetitions
    const totalRepetitions = progresses.reduce((sum, p) => sum + Number(p.get("repetitions") ?? 0), 0);

    // Estimate correct rate based on repetitions and status
    // (If there are reviews, we can estimate recall correct rate is high for mature, medium for review)
    let correctRate = 0;
    if (totalRepetitions > 0) {
      const reviewProgresses = progresses.filter((p) => p.get("status") !== "new");
      const totalCorrectWeight = reviewProgresses.reduce((sum, p) => {
        const status = p.get("status");
        if (status === "mature") return sum + 0.95;
        if (status === "review") return sum + 0.85;
        return sum + 0.70; // learning
      }, 0);
      correctRate = Math.round((totalCorrectWeight / (reviewProgresses.length || 1)) * 100);
      correctRate = Math.min(100, Math.max(60, correctRate));
    }

    // Group topic progress by Deck Title
    const topicMap = new Map<string, { topic: string; total: number; mastered: number }>();
    progresses.forEach((p) => {
      const card = p.get("card") as any;
      const deck = card?.deck;
      const deckTitle = deck?.title ?? "General";
      
      const current = topicMap.get(deckTitle) ?? { topic: deckTitle, total: 0, mastered: 0 };
      current.total += 1;
      if (p.get("status") === "mature") {
        current.mastered += 1;
      }
      topicMap.set(deckTitle, current);
    });

    const timezone = user.get("timezone") || "Asia/Ho_Chi_Minh";
    const today = getLocalDateString(new Date(), timezone);
    const todayNewCardsLearned = progresses.filter((p) => {
      const firstLearnedAt = p.get("firstLearnedAt") as Date | null;
      return firstLearnedAt && getLocalDateString(new Date(firstLearnedAt), timezone) === today;
    }).length;
    const { dailyGoalSchedule, todayNewCardGoal } = getUserGoalData(user);

    res.json({
      data: {
        totalWords: totalCards,
        learnedWords: learnedCards,
        dueToday,
        masteredWords: matureCards,
        streakDays: streakInfo.streak,
        streakCompletedToday: streakInfo.isCompletedToday,
        averagePronunciation: learnedCards > 0 ? 82 : 0, // Mock AI pronunciation average
        exercisesDone: totalRepetitions,
        correctRate: totalRepetitions > 0 ? correctRate : 0,
        topicProgress: [...topicMap.values()],
        todayLearnedCount: todayNewCardsLearned,
        todayNewCardsLearned,
        todayNewCardGoal,
        dailyGoalSchedule
      }
    });
  })
);
