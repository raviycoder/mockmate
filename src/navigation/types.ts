import { NavigatorScreenParams } from '@react-navigation/native';
import { Role, QuizConfig } from '../types';

export type TabParamList = {
  Home: undefined;
  Practice: undefined;
  Progress: undefined;
  Profile: undefined;
  QuizSetup: undefined;
};

export type RootStackParamList = {
  Onboarding: undefined;
  RoleSelect: undefined;
  MainTabs: NavigatorScreenParams<TabParamList>;
  InterviewSetup: undefined;
  InterviewSession: { difficulty: 'easy' | 'medium' | 'hard' | 'mixed'; questionCount: number };
  InterviewReview: { sessionId: string };
  InterviewHistory: undefined;
  QuizSetup: undefined;
  QuizSession: { config: QuizConfig };
  QuizResult: { resultId: string; justCompleted?: boolean };
  QuizHistory: undefined;
  PremiumPack: undefined;
};


