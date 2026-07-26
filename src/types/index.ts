export type Role = 'frontend' | 'backend' | 'fullstack';
export type Difficulty = 'easy' | 'medium' | 'hard';
export type AnswerMode = 'none' | 'text' | 'audio';

export interface QuestionAnswer {
  questionId: string;
  mode: AnswerMode;
  textAnswer?: string;
  audioUri?: string; // Currently unused since we removed expo-av for Expo Go compatibility
  audioDurationSecs?: number;
}

// ---------------- Quiz Types ----------------

export interface QuizConfig {
  difficulty: (Difficulty | 'mixed')[] | Difficulty | 'mixed';
  category: string[] | string;
  questionCount: number;
  timeLimitSecs: number;
  includePremium: boolean;
}

export interface QuizQuestion {
  questionId: string;
  questionText: string;
  options: string[];
  correctIndex: number;
  explanation?: string;
  topic?: string;
  difficulty?: string;
}

export interface QuizResult {
  id: string;
  date: string;
  config: QuizConfig;
  answers: Record<number, number | null>; // question index to selected option index
  score: number;
  timeTakenSecs: number;
}

export interface Question {
  id: string;
  role: Role;
  category: string;
  topic?: string;
  difficulty: Difficulty;
  experienceLevel?: string;
  question: string;
  shortAnswer?: string;
  modelAnswer: string;
  answerStructure?: string[];
  hints: string[];
  followUpQuestions?: string[];
  commonMistakes?: string[];
  tags?: string[];
  estimatedAnswerTimeSec?: number;
  isPremium?: boolean;
}

export interface InterviewSession {
  id: string;
  date: string;
  role: Role;
  difficulty: Difficulty | 'mixed';
  questionIds: string[]; // JSON stringified array in DB
  duration: number; // in seconds
  ratings: Record<string, 'know' | 'practice'>; // questionId -> rating
  score: number; // total 'know' ratings / total questions * 100
  answers?: Record<string, QuestionAnswer>; // questionId -> user's recorded/typed answer
}

export interface UserProfile {
  role: Role;
  streak: number;
  totalSessions: number;
  completedQuestionsCount: number;
  lastActiveDate?: string;
}

export interface WeakTopic {
  category: string;
  count: number;
}
