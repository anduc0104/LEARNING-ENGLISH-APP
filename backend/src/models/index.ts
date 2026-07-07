import { DataTypes, Model } from "sequelize";
import { sequelize } from "../config/database";

export class User extends Model {}
User.init(
  {
    id: { type: DataTypes.BIGINT.UNSIGNED, autoIncrement: true, primaryKey: true },
    fullName: { type: DataTypes.STRING(255), field: "full_name" },
    email: { type: DataTypes.STRING(255), allowNull: false, unique: true },
    passwordHash: { type: DataTypes.STRING(255), allowNull: false, field: "password_hash" },
    role: { type: DataTypes.ENUM("user", "admin"), defaultValue: "user" },
    avatarUrl: { type: DataTypes.TEXT, field: "avatar_url" }
  },
  { sequelize, tableName: "users" }
);

User.prototype.toJSON = function toJSON() {
  const values = { ...this.get() } as Record<string, unknown>;
  delete values.passwordHash;
  return values;
};

export class VocabularySet extends Model {}
VocabularySet.init(
  {
    id: { type: DataTypes.BIGINT.UNSIGNED, autoIncrement: true, primaryKey: true },
    userId: { type: DataTypes.BIGINT.UNSIGNED, field: "user_id" },
    title: { type: DataTypes.STRING(255), allowNull: false },
    description: { type: DataTypes.TEXT },
    topic: { type: DataTypes.STRING(100) },
    level: { type: DataTypes.STRING(50) },
    isPublic: { type: DataTypes.BOOLEAN, defaultValue: false, field: "is_public" }
  },
  { sequelize, tableName: "vocabulary_sets" }
);

export class Vocabulary extends Model {}
Vocabulary.init(
  {
    id: { type: DataTypes.BIGINT.UNSIGNED, autoIncrement: true, primaryKey: true },
    setId: { type: DataTypes.BIGINT.UNSIGNED, field: "set_id" },
    word: { type: DataTypes.STRING(255), allowNull: false },
    meaning: { type: DataTypes.TEXT, allowNull: false },
    phonetic: { type: DataTypes.STRING(255) },
    partOfSpeech: { type: DataTypes.STRING(100), field: "part_of_speech" },
    example: { type: DataTypes.TEXT },
    exampleMeaning: { type: DataTypes.TEXT, field: "example_meaning" },
    audioUrl: { type: DataTypes.TEXT, field: "audio_url" },
    level: { type: DataTypes.STRING(50) },
    topic: { type: DataTypes.STRING(100) }
  },
  { sequelize, tableName: "vocabularies" }
);

export class UserVocabularyProgress extends Model {}
UserVocabularyProgress.init(
  {
    id: { type: DataTypes.BIGINT.UNSIGNED, autoIncrement: true, primaryKey: true },
    userId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, field: "user_id" },
    vocabularyId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, field: "vocabulary_id" },
    status: { type: DataTypes.ENUM("new", "learning", "review", "mastered"), defaultValue: "new" },
    easeFactor: { type: DataTypes.FLOAT, defaultValue: 2.5, field: "ease_factor" },
    intervalDays: { type: DataTypes.INTEGER, defaultValue: 0, field: "interval_days" },
    repetitionCount: { type: DataTypes.INTEGER, defaultValue: 0, field: "repetition_count" },
    correctCount: { type: DataTypes.INTEGER, defaultValue: 0, field: "correct_count" },
    wrongCount: { type: DataTypes.INTEGER, defaultValue: 0, field: "wrong_count" },
    lastReviewedAt: { type: DataTypes.DATE, field: "last_reviewed_at" },
    nextReviewAt: { type: DataTypes.DATE, field: "next_review_at" }
  },
  {
    sequelize,
    tableName: "user_vocabulary_progress",
    indexes: [{ unique: true, fields: ["user_id", "vocabulary_id"] }]
  }
);

export class GrammarLesson extends Model {}
GrammarLesson.init(
  {
    id: { type: DataTypes.BIGINT.UNSIGNED, autoIncrement: true, primaryKey: true },
    title: { type: DataTypes.STRING(255), allowNull: false },
    description: { type: DataTypes.TEXT },
    formula: { type: DataTypes.TEXT },
    usageNote: { type: DataTypes.TEXT, field: "usage_note" },
    examples: { type: DataTypes.JSON },
    level: { type: DataTypes.STRING(50) }
  },
  { sequelize, tableName: "grammar_lessons" }
);

export class Exercise extends Model {}
Exercise.init(
  {
    id: { type: DataTypes.BIGINT.UNSIGNED, autoIncrement: true, primaryKey: true },
    grammarLessonId: { type: DataTypes.BIGINT.UNSIGNED, field: "grammar_lesson_id" },
    vocabularyId: { type: DataTypes.BIGINT.UNSIGNED, field: "vocabulary_id" },
    question: { type: DataTypes.TEXT, allowNull: false },
    type: { type: DataTypes.STRING(100) },
    options: { type: DataTypes.JSON },
    correctAnswer: { type: DataTypes.TEXT, field: "correct_answer" },
    explanation: { type: DataTypes.TEXT },
    level: { type: DataTypes.STRING(50) }
  },
  { sequelize, tableName: "exercises" }
);

export class ExerciseAttempt extends Model {}
ExerciseAttempt.init(
  {
    id: { type: DataTypes.BIGINT.UNSIGNED, autoIncrement: true, primaryKey: true },
    userId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, field: "user_id" },
    exerciseId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, field: "exercise_id" },
    answer: { type: DataTypes.TEXT },
    isCorrect: { type: DataTypes.BOOLEAN, field: "is_correct" }
  },
  { sequelize, tableName: "exercise_attempts", updatedAt: false }
);

export class PronunciationAttempt extends Model {}
PronunciationAttempt.init(
  {
    id: { type: DataTypes.BIGINT.UNSIGNED, autoIncrement: true, primaryKey: true },
    userId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, field: "user_id" },
    vocabularyId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, field: "vocabulary_id" },
    recognizedText: { type: DataTypes.TEXT, field: "recognized_text" },
    score: { type: DataTypes.INTEGER },
    audioUrl: { type: DataTypes.TEXT, field: "audio_url" }
  },
  { sequelize, tableName: "pronunciation_attempts", updatedAt: false }
);

User.hasMany(VocabularySet, { foreignKey: "userId", as: "vocabularySets" });
VocabularySet.belongsTo(User, { foreignKey: "userId", as: "owner" });

VocabularySet.hasMany(Vocabulary, { foreignKey: "setId", as: "vocabularies", onDelete: "CASCADE" });
Vocabulary.belongsTo(VocabularySet, { foreignKey: "setId", as: "set" });

User.hasMany(UserVocabularyProgress, { foreignKey: "userId", as: "progresses" });
UserVocabularyProgress.belongsTo(User, { foreignKey: "userId", as: "user" });
Vocabulary.hasMany(UserVocabularyProgress, { foreignKey: "vocabularyId", as: "progresses" });
UserVocabularyProgress.belongsTo(Vocabulary, { foreignKey: "vocabularyId", as: "vocabulary" });

GrammarLesson.hasMany(Exercise, { foreignKey: "grammarLessonId", as: "exercises" });
Exercise.belongsTo(GrammarLesson, { foreignKey: "grammarLessonId", as: "grammarLesson" });
Vocabulary.hasMany(Exercise, { foreignKey: "vocabularyId", as: "exercises" });
Exercise.belongsTo(Vocabulary, { foreignKey: "vocabularyId", as: "vocabulary" });

User.hasMany(ExerciseAttempt, { foreignKey: "userId", as: "exerciseAttempts" });
ExerciseAttempt.belongsTo(User, { foreignKey: "userId", as: "user" });
Exercise.hasMany(ExerciseAttempt, { foreignKey: "exerciseId", as: "attempts" });
ExerciseAttempt.belongsTo(Exercise, { foreignKey: "exerciseId", as: "exercise" });

User.hasMany(PronunciationAttempt, { foreignKey: "userId", as: "pronunciationAttempts" });
PronunciationAttempt.belongsTo(User, { foreignKey: "userId", as: "user" });
Vocabulary.hasMany(PronunciationAttempt, { foreignKey: "vocabularyId", as: "pronunciationAttempts" });
PronunciationAttempt.belongsTo(Vocabulary, { foreignKey: "vocabularyId", as: "vocabulary" });

export const models = {
  User,
  VocabularySet,
  Vocabulary,
  UserVocabularyProgress,
  GrammarLesson,
  Exercise,
  ExerciseAttempt,
  PronunciationAttempt
};
