export type Role = "user" | "admin";

export interface User {
  id: number;
  fullName: string;
  email: string;
  role: Role;
  avatarUrl?: string;
}

export interface Vocabulary {
  id: number;
  setId: number;
  word: string;
  meaning: string;
  phonetic?: string;
  partOfSpeech?: string;
  example?: string;
  exampleMeaning?: string;
  audioUrl?: string;
  level?: string;
  topic?: string;
}

export interface VocabularySet {
  id: number;
  userId: number;
  title: string;
  description?: string;
  topic?: string;
  level?: string;
  isPublic: boolean;
  vocabularies?: Vocabulary[];
}

export interface Progress {
  id: number;
  userId: number;
  vocabularyId: number;
  status: "new" | "learning" | "review" | "mastered";
  easeFactor: number;
  intervalDays: number;
  repetitionCount: number;
  correctCount: number;
  wrongCount: number;
  lastReviewedAt?: string;
  nextReviewAt?: string;
  vocabulary?: Vocabulary;
}

export interface GrammarLesson {
  id: number;
  title: string;
  description?: string;
  formula?: string;
  usageNote?: string;
  examples?: string[];
  level?: string;
  exercises?: Exercise[];
}

export interface Exercise {
  id: number;
  grammarLessonId?: number;
  vocabularyId?: number;
  question: string;
  type: string;
  options: string[];
  correctAnswer: string;
  explanation?: string;
  level?: string;
}

export interface ExerciseAttempt {
  id: number;
  exerciseId: number;
  answer: string;
  isCorrect: boolean;
  exercise?: Exercise;
  createdAt: string;
}

export interface PronunciationAttempt {
  id: number;
  vocabularyId: number;
  recognizedText: string;
  score: number;
  vocabulary?: Vocabulary;
  createdAt: string;
}

export interface LearningStats {
  totalWords: number;
  learnedWords: number;
  dueToday: number;
  masteredWords: number;
  streakDays: number;
  averagePronunciation: number;
  exercisesDone: number;
  correctRate: number;
  topicProgress: Array<{ topic: string; total: number; mastered: number }>;
}

export interface ApiList<T> {
  data: T[];
}

export interface ApiItem<T> {
  data: T;
}
