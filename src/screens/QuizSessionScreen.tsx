import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated, Alert, ActivityIndicator } from 'react-native';
import ScreenWrapper from '../components/ui/ScreenWrapper';
import { useRoute, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../components/ui/ThemeContext';
import Timer from '../components/ui/Timer';
import { RootStackParamList } from '../navigation/types';
import { QuizConfig, QuizQuestion, QuizResult } from '../types';
import { generateQuiz } from '../utils/quizEngine';

type QuizSessionRouteProp = {
  key: string;
  name: 'QuizSession';
  params: { config: QuizConfig };
};

type QuizSessionNavigationProp = NativeStackNavigationProp<RootStackParamList, 'QuizSession'>;

const QuizSessionScreen: React.FC = () => {
  const { colors, isDark } = useTheme();
  const route = useRoute<QuizSessionRouteProp>();
  const navigation = useNavigation<QuizSessionNavigationProp>();
  const { config } = route.params;

  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number | null>>({}); // index -> selected option
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [isSaving, setIsSaving] = useState(false); // prevents double-navigation
  
  // Timers and animations
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  // Initialize quiz
  useEffect(() => {
    const qList = generateQuiz(config);
    if (qList.length === 0) {
      Alert.alert('No Questions Found', 'Try changing your filter settings.', [
        { text: 'OK', onPress: () => navigation.goBack() }
      ]);
      return;
    }
    setQuestions(qList);
    
    // Animate first question in
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start(() => setIsTimerRunning(true));
  }, []);

  const currentQ = questions[currentIndex];

  const handleSelectOption = (index: number) => {
    if (feedback !== null || answers[currentIndex] !== undefined) return; // Prevent multiple clicks

    setIsTimerRunning(false);
    
    const isCorrect = index === currentQ.correctIndex;
    setFeedback(isCorrect ? 'correct' : 'wrong');
    setAnswers(prev => ({ ...prev, [currentIndex]: index }));

    // Wait a brief moment to show feedback & explanation, then advance
    const delay = currentQ.explanation ? 2500 : 1200;
    setTimeout(() => {
      advanceQuestion();
    }, delay);
  };

  const handleTimeUp = () => {
    if (feedback !== null) return;
    setAnswers(prev => ({ ...prev, [currentIndex]: null })); // null = skipped due to time
    advanceQuestion();
  };

  const handleSkip = () => {
    if (feedback !== null) return;
    setIsTimerRunning(false);
    setAnswers(prev => ({ ...prev, [currentIndex]: null }));
    advanceQuestion();
  };

  const advanceQuestion = () => {
    setFeedback(null);
    fadeAnim.setValue(0);
    
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(prev => prev + 1);
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start(() => setIsTimerRunning(true));
    } else {
      // Move index past the end — the useEffect below handles save + navigate
      setCurrentIndex(questions.length);
    }
  };

  // Single source of truth: save to DB then navigate when quiz is done
  useEffect(() => {
    if (currentIndex >= questions.length && questions.length > 0 && !isSaving) {
      setIsSaving(true);
      const finish = async () => {
        try {
          let correctCount = 0;
          // Use the final answers snapshot
          Object.keys(answers).forEach(qIdx => {
            const idx = parseInt(qIdx, 10);
            if (idx < questions.length && answers[idx] === questions[idx].correctIndex) {
              correctCount++;
            }
          });

          const score = Math.round((correctCount / questions.length) * 100);
          const resultId = `quiz_${Date.now()}`;
          
          const result: QuizResult = {
            id: resultId,
            date: new Date().toISOString(),
            config,
            answers,
            score,
            timeTakenSecs: 0,
          };

          const { saveQuizResult } = require('../database/db');
          await saveQuizResult(result);
          
          navigation.replace('QuizResult', { resultId, justCompleted: true });
        } catch (e) {
          console.error('Failed to save quiz result:', e);
          // Navigate anyway so user isn't stuck
          navigation.replace('MainTabs', { screen: 'Home' });
        }
      };
      finish();
    }
  }, [currentIndex, questions.length, isSaving]);

  if (!currentQ || currentIndex >= questions.length) {
    return (
      <ScreenWrapper style={{ justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </ScreenWrapper>
    );
  }

  return (
    <ScreenWrapper>
      <View style={styles.header}>
        <TouchableOpacity style={styles.closeButton} onPress={() => {
          Alert.alert('Quit Quiz?', 'Your progress will be lost.', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Quit', style: 'destructive', onPress: () => navigation.goBack() }
          ]);
        }}>
          <Ionicons name="close" size={24} color={colors.textSecondary} />
        </TouchableOpacity>
        
        <View style={styles.progressContainer}>
          <Text style={[styles.progressText, { color: colors.textSecondary }]}>
            Question {currentIndex + 1} of {questions.length}
          </Text>
          <View style={[styles.progressBarBg, { backgroundColor: colors.border }]}>
            <View 
              style={[
                styles.progressBarFill, 
                { 
                  backgroundColor: colors.primary, 
                  width: `${((currentIndex) / questions.length) * 100}%` 
                }
              ]} 
            />
          </View>
        </View>

        <Timer 
          duration={config.timeLimitSecs} 
          isRunning={isTimerRunning} 
          onTimeUp={handleTimeUp}
          // use a key to reset timer on each question
          key={`timer-${currentIndex}`}
        />
      </View>

      <Animated.ScrollView 
        contentContainerStyle={styles.content}
        style={{ opacity: fadeAnim }}
      >
        <View style={[styles.questionCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.questionText, { color: colors.text }]}>
            {currentQ.questionText}
          </Text>
        </View>

        <View style={styles.optionsContainer}>
          {currentQ.options.map((opt, idx) => {
            const isSelected = answers[currentIndex] === idx;
            const isCorrect = idx === currentQ.correctIndex;
            
            let bgColor = colors.card;
            let borderColor = colors.border;
            let textColor = colors.text;

            if (feedback !== null) {
              if (isCorrect) {
                bgColor = colors.success + '20';
                borderColor = colors.success;
                textColor = colors.success;
              } else if (isSelected) {
                bgColor = colors.danger + '20';
                borderColor = colors.danger;
                textColor = colors.danger;
              }
            }

            return (
              <TouchableOpacity
                key={idx}
                disabled={feedback !== null}
                style={[
                  styles.optionButton,
                  { backgroundColor: bgColor, borderColor }
                ]}
                onPress={() => handleSelectOption(idx)}
              >
                <View style={styles.optionContent}>
                  <Text style={[styles.optionLabel, { color: colors.textSecondary }]}>
                    {['A', 'B', 'C', 'D'][idx]}
                  </Text>
                  <Text style={[styles.optionText, { color: textColor }]}>
                    {opt}
                  </Text>
                </View>
                {feedback !== null && isCorrect && (
                  <Ionicons name="checkmark-circle" size={24} color={colors.success} />
                )}
                {feedback !== null && isSelected && !isCorrect && (
                  <Ionicons name="close-circle" size={24} color={colors.danger} />
                )}
              </TouchableOpacity>
            );
          })}
        </View>

        {feedback !== null && currentQ.explanation && (
          <View style={[styles.explanationCard, { backgroundColor: colors.card, borderColor: colors.primary + '50' }]}>
            <View style={styles.explanationHeader}>
              <Ionicons name="bulb" size={18} color={colors.primary} />
              <Text style={[styles.explanationTitle, { color: colors.primary }]}>Explanation</Text>
            </View>
            <Text style={[styles.explanationText, { color: colors.text }]}>
              {currentQ.explanation}
            </Text>
          </View>
        )}
      </Animated.ScrollView>

      <View style={[styles.footer, { borderTopColor: colors.border }]}>
        <TouchableOpacity 
          style={styles.skipButton}
          onPress={handleSkip}
          disabled={feedback !== null}
        >
          <Text style={[styles.skipButtonText, { color: colors.textSecondary }]}>Skip Question</Text>
        </TouchableOpacity>
      </View>
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    gap: 16,
  },
  closeButton: {
    padding: 4,
  },
  progressContainer: {
    flex: 1,
  },
  progressText: {
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 6,
  },
  progressBarBg: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
  },
  content: {
    padding: 20,
    paddingBottom: 40,
    maxWidth: 800,
    width: '100%',
    alignSelf: 'center',
  },
  questionCard: {
    padding: 24,
    borderRadius: 20,
    borderWidth: 1,
    marginBottom: 24,
  },
  questionText: {
    fontSize: 18,
    fontWeight: '600',
    lineHeight: 28,
  },
  optionsContainer: {
    gap: 12,
  },
  optionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1.5,
  },
  optionContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    paddingRight: 10,
  },
  optionLabel: {
    fontSize: 16,
    fontWeight: '800',
    marginRight: 12,
    width: 20,
  },
  optionText: {
    fontSize: 15,
    fontWeight: '500',
    lineHeight: 22,
    flex: 1,
  },
  footer: {
    padding: 20,
    borderTopWidth: 1,
    alignItems: 'center',
  },
  skipButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
  },
  skipButtonText: {
    fontSize: 15,
    fontWeight: '600',
  },
  explanationCard: {
    marginTop: 16,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
  },
  explanationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  explanationTitle: {
    fontSize: 14,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  explanationText: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '400',
  },
});

export default QuizSessionScreen;
