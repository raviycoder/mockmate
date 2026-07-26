import { NavigatorScreenParams } from '@react-navigation/native';
import { Role, QuizConfig } from '../types';

export type TabParamList = {
  Home: undefined;
  QuizSetup: undefined;
  Profile: undefined;
};

export type RootStackParamList = {
  Onboarding: undefined;
  RoleSelect: undefined;
  MainTabs: NavigatorScreenParams<TabParamList>;
  Practice: undefined;
  Progress: undefined;
  InterviewSetup: undefined;
  InterviewSession: { difficulty: ('easy' | 'medium' | 'hard' | 'mixed')[] | string; questionCount: number };
  InterviewReview: { sessionId: string };
  InterviewHistory: undefined;
  QuizSetup: undefined;
  QuizSession: { config: QuizConfig };
  QuizResult: { resultId: string; justCompleted?: boolean };
  QuizHistory: undefined;
  PremiumPack: undefined;
};


