import { DataTypes, Model } from "sequelize";
import { sequelize } from "../config/database";
import { getLocalDateString, getYesterdayDateString } from "../services/streak";

export class User extends Model {}
User.init(
  {
    id: { type: DataTypes.BIGINT.UNSIGNED, autoIncrement: true, primaryKey: true },
    fullName: { type: DataTypes.STRING(255), field: "full_name" },
    email: { type: DataTypes.STRING(255), allowNull: false, unique: true },
    passwordHash: { type: DataTypes.STRING(255), allowNull: false, field: "password_hash" },
    role: { type: DataTypes.ENUM("user", "admin"), defaultValue: "user" },
    avatarUrl: { type: DataTypes.TEXT, field: "avatar_url" },
    streakCount: { type: DataTypes.INTEGER, defaultValue: 0, field: "streak_count" },
    lastActiveDate: { type: DataTypes.DATEONLY, allowNull: true, field: "last_active_date" },
    timezone: { type: DataTypes.STRING(100), defaultValue: "Asia/Ho_Chi_Minh", field: "timezone" },
    dailyGoalSchedule: { type: DataTypes.JSON, allowNull: true, field: "daily_goal_schedule" }
  },
  { sequelize, tableName: "users" }
);

User.prototype.toJSON = function toJSON() {
  const values = { ...this.get() } as Record<string, unknown>;
  delete values.passwordHash;

  const timezone = (values.timezone as string) || "Asia/Ho_Chi_Minh";
  const today = getLocalDateString(new Date(), timezone);
  const yesterday = getYesterdayDateString(new Date(), timezone);
  const lastActiveDate = values.lastActiveDate as string | null;
  const streakCount = Number(values.streakCount || 0);

  let currentStreak = 0;
  let streakCompletedToday = false;

  if (lastActiveDate) {
    if (lastActiveDate === today) {
      currentStreak = streakCount;
      streakCompletedToday = true;
    } else if (lastActiveDate === yesterday) {
      currentStreak = streakCount;
      streakCompletedToday = false;
    }
  }

  values.currentStreak = currentStreak;
  values.streakCompletedToday = streakCompletedToday;

  return values;
};

export class Deck extends Model {}
Deck.init(
  {
    id: { type: DataTypes.BIGINT.UNSIGNED, autoIncrement: true, primaryKey: true },
    userId: { type: DataTypes.BIGINT.UNSIGNED, field: "user_id" },
    title: { type: DataTypes.STRING(255), allowNull: false },
    description: { type: DataTypes.TEXT },
    topic: { type: DataTypes.STRING(100) },
    level: { type: DataTypes.STRING(50) },
    isPublic: { type: DataTypes.BOOLEAN, defaultValue: false, field: "is_public" }
  },
  { sequelize, tableName: "decks" }
);

export class LearningCard extends Model {}
LearningCard.init(
  {
    id: { type: DataTypes.BIGINT.UNSIGNED, autoIncrement: true, primaryKey: true },
    deckId: { type: DataTypes.BIGINT.UNSIGNED, field: "deck_id" },
    cardType: { type: DataTypes.STRING(50), allowNull: false, field: "card_type" },
    frontContent: { type: DataTypes.JSON, allowNull: false, field: "front_content" },
    backContent: { type: DataTypes.JSON, allowNull: false, field: "back_content" },
    difficulty: { type: DataTypes.FLOAT, defaultValue: 0 },
    audioUrl: { type: DataTypes.TEXT, field: "audio_url" },
    imageUrl: { type: DataTypes.TEXT, field: "image_url" },
    metadata: { type: DataTypes.JSON }
  },
  { sequelize, tableName: "learning_cards" }
);

export class LearningProgress extends Model {}
LearningProgress.init(
  {
    id: { type: DataTypes.BIGINT.UNSIGNED, autoIncrement: true, primaryKey: true },
    userId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, field: "user_id" },
    cardId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, field: "card_id" },
    status: { type: DataTypes.ENUM("new", "learning", "review", "mature"), defaultValue: "new" },
    firstLearnedAt: { type: DataTypes.DATE, allowNull: true, field: "first_learned_at" },
    lastReviewed: { type: DataTypes.DATE, field: "last_reviewed" },
    nextReview: { type: DataTypes.DATE, field: "next_review" },
    easeFactor: { type: DataTypes.FLOAT, defaultValue: 2.5, field: "ease_factor" },
    interval: { type: DataTypes.INTEGER, defaultValue: 0 },
    repetitions: { type: DataTypes.INTEGER, defaultValue: 0 }
  },
  {
    sequelize,
    tableName: "learning_progress",
    indexes: [{ unique: true, fields: ["user_id", "card_id"] }]
  }
);

User.hasMany(Deck, { foreignKey: "userId", as: "decks" });
Deck.belongsTo(User, { foreignKey: "userId", as: "owner" });

Deck.hasMany(LearningCard, { foreignKey: "deckId", as: "cards", onDelete: "CASCADE" });
LearningCard.belongsTo(Deck, { foreignKey: "deckId", as: "deck" });

User.hasMany(LearningProgress, { foreignKey: "userId", as: "progresses" });
LearningProgress.belongsTo(User, { foreignKey: "userId", as: "user" });
LearningCard.hasMany(LearningProgress, { foreignKey: "cardId", as: "progresses" });
LearningProgress.belongsTo(LearningCard, { foreignKey: "cardId", as: "card" });

export class Exam extends Model {}
Exam.init(
  {
    id: { type: DataTypes.BIGINT.UNSIGNED, autoIncrement: true, primaryKey: true },
    title: { type: DataTypes.STRING(255), allowNull: false },
    timeLimit: { type: DataTypes.INTEGER, defaultValue: 1200, field: "time_limit" },
    questions: { type: DataTypes.JSON, allowNull: false }
  },
  { sequelize, tableName: "exams" }
);

export class ExamAttempt extends Model {}
ExamAttempt.init(
  {
    id: { type: DataTypes.BIGINT.UNSIGNED, autoIncrement: true, primaryKey: true },
    userId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, field: "user_id" },
    examId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, field: "exam_id" },
    score: { type: DataTypes.FLOAT, allowNull: false },
    answers: { type: DataTypes.JSON, allowNull: false },
    feedback: { type: DataTypes.JSON, allowNull: true },
    timeSpent: { type: DataTypes.INTEGER, defaultValue: 0, field: "time_spent" }
  },
  { sequelize, tableName: "exam_attempts" }
);

User.hasMany(ExamAttempt, { foreignKey: "userId", as: "examAttempts" });
ExamAttempt.belongsTo(User, { foreignKey: "userId", as: "user" });

Exam.hasMany(ExamAttempt, { foreignKey: "examId", as: "attempts", onDelete: "CASCADE" });
ExamAttempt.belongsTo(Exam, { foreignKey: "examId", as: "exam" });

export const models = {
  User,
  Deck,
  LearningCard,
  LearningProgress,
  Exam,
  ExamAttempt
};
