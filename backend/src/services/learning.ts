import { Op } from "sequelize";
import { Deck, LearningCard, LearningProgress } from "../models";
import { getAccessibleDeckIds } from "./access";

export const ensureProgressForUser = async (user: any) => {
  const deckIds = await getAccessibleDeckIds(user);
  if (!deckIds.length) return;

  const cards = await LearningCard.findAll({
    where: { deckId: { [Op.in]: deckIds } },
    attributes: ["id"]
  });

  for (const card of cards) {
    await LearningProgress.findOrCreate({
      where: {
        userId: user.get("id"),
        cardId: card.get("id")
      },
      defaults: {
        userId: user.get("id"),
        cardId: card.get("id"),
        status: "new",
        easeFactor: 2.5,
        interval: 0,
        repetitions: 0
      }
    });
  }
};

export const nextReviewFromRating = (rating: "again" | "hard" | "good" | "easy", current: any) => {
  const now = new Date();
  const nextReviewAt = new Date(now);
  let repetitions = Number(current.get("repetitions") ?? 0);
  let easeFactor = Number(current.get("easeFactor") ?? 2.5);
  let interval = Number(current.get("interval") ?? 0);
  let status = current.get("status") ?? "new";

  const intervals = [1, 3, 7, 14, 30, 60, 120];

  if (rating === "again") {
    // Reset interval back to beginning
    interval = 0;
    repetitions = 0;
    status = "learning";
    nextReviewAt.setMinutes(nextReviewAt.getMinutes() + 5);
    easeFactor = Math.max(1.3, easeFactor - 0.2);
  } else if (rating === "hard") {
    // remembered with difficulty
    interval = 1;
    repetitions = Math.max(0, repetitions - 1);
    status = "learning";
    nextReviewAt.setDate(nextReviewAt.getDate() + 1);
    easeFactor = Math.max(1.3, easeFactor - 0.15);
  } else if (rating === "good") {
    // know it
    const idx = Math.min(repetitions, intervals.length - 1);
    interval = intervals[idx];
    repetitions += 1;
    if (repetitions >= intervals.length) {
      status = "mature";
    } else {
      status = "review";
    }
    nextReviewAt.setDate(nextReviewAt.getDate() + interval);
  } else if (rating === "easy") {
    // very easy
    const idx = Math.min(repetitions + 1, intervals.length - 1);
    interval = intervals[idx];
    repetitions += 2;
    easeFactor += 0.15;
    if (repetitions >= intervals.length) {
      status = "mature";
    } else {
      status = "review";
    }
    nextReviewAt.setDate(nextReviewAt.getDate() + interval);
  }

  return {
    status,
    easeFactor,
    interval,
    nextReview: nextReviewAt,
    lastReviewed: now,
    repetitions
  };
};
