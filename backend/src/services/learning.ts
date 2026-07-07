import { Op } from "sequelize";
import { UserVocabularyProgress, Vocabulary } from "../models";
import { getAccessibleSetIds } from "./access";

export const ensureProgressForUser = async (user: any) => {
  const setIds = await getAccessibleSetIds(user);
  if (!setIds.length) return;

  const vocabularies = await Vocabulary.findAll({
    where: { setId: { [Op.in]: setIds } },
    attributes: ["id"]
  });

  for (const vocabulary of vocabularies) {
    await UserVocabularyProgress.findOrCreate({
      where: {
        userId: user.get("id"),
        vocabularyId: vocabulary.get("id")
      },
      defaults: {
        userId: user.get("id"),
        vocabularyId: vocabulary.get("id"),
        status: "new"
      }
    });
  }
};

export const nextReviewFromRating = (rating: string, current: any) => {
  const now = new Date();
  const nextReviewAt = new Date(now);
  let intervalDays = Number(current.get("intervalDays") ?? 0);
  let easeFactor = Number(current.get("easeFactor") ?? 2.5);
  let status = current.get("status") ?? "new";
  let correctDelta = 1;
  let wrongDelta = 0;

  if (rating === "forgot") {
    nextReviewAt.setMinutes(nextReviewAt.getMinutes() + 5);
    intervalDays = 0;
    easeFactor = Math.max(1.3, easeFactor - 0.2);
    status = "learning";
    correctDelta = 0;
    wrongDelta = 1;
  }

  if (rating === "hard") {
    nextReviewAt.setDate(nextReviewAt.getDate() + 1);
    intervalDays = 1;
    easeFactor = Math.max(1.3, easeFactor - 0.1);
    status = "review";
  }

  if (rating === "good") {
    nextReviewAt.setDate(nextReviewAt.getDate() + 3);
    intervalDays = 3;
    status = "review";
  }

  if (rating === "easy") {
    nextReviewAt.setDate(nextReviewAt.getDate() + 7);
    intervalDays = 7;
    easeFactor += 0.1;
    status = Number(current.get("repetitionCount") ?? 0) >= 2 ? "mastered" : "review";
  }

  if (rating === "very_easy") {
    nextReviewAt.setDate(nextReviewAt.getDate() + 14);
    intervalDays = 14;
    easeFactor += 0.2;
    status = "mastered";
  }

  return {
    status,
    easeFactor,
    intervalDays,
    nextReviewAt,
    lastReviewedAt: now,
    repetitionCount: Number(current.get("repetitionCount") ?? 0) + 1,
    correctCount: Number(current.get("correctCount") ?? 0) + correctDelta,
    wrongCount: Number(current.get("wrongCount") ?? 0) + wrongDelta
  };
};
