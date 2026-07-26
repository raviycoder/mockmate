import quizData from '../data/mockmate_quiz_400.json';
import { QuizConfig, QuizQuestion } from '../types';

interface RawQuizQuestion {
  id: string;
  topic: string;
  difficulty: 'easy' | 'medium' | 'hard';
  question: string;
  options: string[];
  correctAnswerIndex: number;
  correctAnswer: string;
  explanation?: string;
  isPremium?: boolean;
}

const allQuestions = quizData.questions as RawQuizQuestion[];

// Helper to shuffle an array
const shuffleArray = <T>(array: T[]): T[] => {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
};

export const generateQuiz = (config: QuizConfig): QuizQuestion[] => {
  const selectedCategories = Array.isArray(config.category) ? config.category : [config.category];
  const selectedDifficulties = Array.isArray(config.difficulty) ? config.difficulty : [config.difficulty];

  // 1. Filter questions based on config
  let pool = allQuestions.filter((q) => {
    // Filter out premium if includePremium is false
    if (!config.includePremium && q.isPremium) return false;
    
    // Filter by topic / category
    if (!selectedCategories.includes('all') && !selectedCategories.includes(q.topic)) return false;
    
    // Filter by difficulty
    if (!selectedDifficulties.includes('mixed') && !selectedDifficulties.includes(q.difficulty)) return false;
    
    return true;
  });

  // Fallback 1: Drop difficulty filter if pool is too small
  if (pool.length < config.questionCount) {
    pool = allQuestions.filter((q) => {
      if (!config.includePremium && q.isPremium) return false;
      if (!selectedCategories.includes('all') && !selectedCategories.includes(q.topic)) return false;
      return true;
    });
  }

  // Fallback 2: Drop category filter if pool is still too small
  if (pool.length < config.questionCount) {
    pool = allQuestions.filter((q) => {
      if (!config.includePremium && q.isPremium) return false;
      return true;
    });
  }

  // Shuffle and select the required number of questions
  const selectedQuestions = shuffleArray(pool).slice(0, config.questionCount);

  // Map to QuizQuestion
  return selectedQuestions.map((q) => {
    const options = [...q.options];
    const correctAnswerText = q.correctAnswer || q.options[q.correctAnswerIndex];
    const shuffledOptions = shuffleArray(options);
    const correctIndex = shuffledOptions.indexOf(correctAnswerText);

    return {
      questionId: q.id,
      questionText: q.question,
      options: shuffledOptions,
      correctIndex: correctIndex !== -1 ? correctIndex : q.correctAnswerIndex,
      explanation: q.explanation,
      topic: q.topic,
      difficulty: q.difficulty,
    };
  });
};
