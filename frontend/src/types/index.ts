export type Role = "user" | "admin";

export type DayKey = "sun" | "mon" | "tue" | "wed" | "thu" | "fri" | "sat";

export type DailyGoalSchedule = Record<DayKey, number>;

export interface User {
  id: number;
  fullName: string;
  email: string;
  role: Role;
  avatarUrl?: string;
  currentStreak?: number;
  streakCompletedToday?: boolean;
  dailyGoalSchedule?: DailyGoalSchedule;
}

export type CardType =
  | "vocabulary"
  | "grammar"
  | "sentence"
  | "pronunciation"
  | "listening"
  | "speaking"
  | "fill_blank"
  | "multiple_choice"
  | "translation"
  | "image";

export interface LearningCard {
  id: number;
  deckId: number;
  cardType: CardType;
  frontContent: any;
  backContent: any;
  difficulty?: number;
  audioUrl?: string;
  imageUrl?: string;
  metadata?: any;
  createdAt?: string;
  updatedAt?: string;
  deck?: Deck;
  // Compatibility helpers
  word?: string;
  meaning?: string;
  phonetic?: string;
  partOfSpeech?: string;
  example?: string;
  exampleMeaning?: string;
}

export interface Deck {
  id: number;
  userId: number;
  title: string;
  description?: string;
  topic?: string;
  level?: string;
  isPublic: boolean;
  cards?: LearningCard[];
  // Compatibility helper
  vocabularies?: LearningCard[];
}

export interface LearningProgress {
  id: number;
  userId: number;
  cardId: number;
  status: "new" | "learning" | "review" | "mature";
  easeFactor: number;
  interval: number;
  repetitions: number;
  firstLearnedAt?: string;
  lastReviewed?: string;
  nextReview?: string;
  card?: LearningCard;
  
  // Compatibility helpers
  vocabularyId?: number;
  intervalDays?: number;
  repetitionCount?: number;
  correctCount?: number;
  wrongCount?: number;
  lastReviewedAt?: string;
  nextReviewAt?: string;
  vocabulary?: LearningCard;
}

// Backward compatibility mappings
export type Vocabulary = LearningCard;
export type VocabularySet = Deck;
export type Progress = LearningProgress;

export interface LearningStats {
  totalWords: number;
  learnedWords: number;
  dueToday: number;
  masteredWords: number;
  streakDays: number;
  streakCompletedToday?: boolean;
  averagePronunciation: number;
  exercisesDone: number;
  correctRate: number;
  topicProgress: Array<{ topic: string; total: number; mastered: number }>;
  todayLearnedCount?: number;
  todayNewCardsLearned?: number;
  todayNewCardGoal?: number;
  dailyGoalSchedule?: DailyGoalSchedule;
}

export interface ApiList<T> {
  data: T[];
}

export interface ApiItem<T> {
  data: T;
}
