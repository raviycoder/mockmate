import React, { useEffect, useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Alert, ActivityIndicator, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import ScreenWrapper from '../components/ui/ScreenWrapper';
import { useTheme } from '../components/ui/ThemeContext';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { getUserRole } from '../storage/preferences';
import { saveSession } from '../database/db';
import questionsData from '../data/questions.json';
import { Question, Role, InterviewSession, QuestionAnswer } from '../types';
import QuestionCard from '../components/ui/QuestionCard';
import Timer from '../components/ui/Timer';
import Button from '../components/ui/Button';
import AnswerPanel from '../components/ui/AnswerPanel';
import { Ionicons } from '@expo/vector-icons';

type Props = NativeStackScreenProps<RootStackParamList, 'InterviewSession'>;

const InterviewSessionScreen: React.FC<Props> = ({ route, navigation }) => {
  const { difficulty, questionCount } = route.params;
  const { colors } = useTheme();

  const [loading, setLoading] = useState(true);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  
  // Phase: 'prep' | 'answering'
  const [phase, setPhase] = useState<'prep' | 'answering'>('prep');
  const [sessionStartTime] = useState<number>(Date.now());
  const [questionStartTime, setQuestionStartTime] = useState<number>(Date.now());
  const [totalElapsedTime, setTotalElapsedTime] = useState<number>(0);
  // Answers per question (audio URI or typed text)
  const [answersMap, setAnswersMap] = useState<Record<string, QuestionAnswer>>({});

  useEffect(() => {
    const prepareQuestions = async () => {
      try {
        const userRole = await getUserRole();
        const roleFilter = userRole || 'frontend';

        // Filter by role
        let filtered = (questionsData as Question[]).filter((q) => {
          if (roleFilter === 'fullstack') return true;
          return q.role === roleFilter;
        });

        // Filter by difficulty (supports array or single string)
        const selectedDifficulties = Array.isArray(difficulty) ? difficulty : [difficulty];
        if (!selectedDifficulties.includes('mixed')) {
          filtered = filtered.filter((q) => selectedDifficulties.includes(q.difficulty));
        }

        // Shuffle questions
        const shuffled = [...filtered].sort(() => Math.random() - 0.5);
        
        // Take count
        const selected = shuffled.slice(0, questionCount);

        if (selected.length === 0) {
          Alert.alert(
            'No Questions',
            `We couldn't find any questions matching the selected criteria (${roleFilter} - ${difficulty}). Setup a different interview.`,
            [{ text: 'Go Back', onPress: () => navigation.goBack() }]
          );
          return;
        }

        setQuestions(selected);
        setQuestionStartTime(Date.now());
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };

    prepareQuestions();
  }, [difficulty, questionCount]);

  const handleSkipPrep = () => {
    setPhase('answering');
    setQuestionStartTime(Date.now());
  };

  const recordTimeSpent = () => {
    const now = Date.now();
    const spent = Math.round((now - questionStartTime) / 1000);
    setTotalElapsedTime((prev) => prev + spent);
  };

  const handleNextQuestion = () => {
    recordTimeSpent();
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      setPhase('prep');
      setQuestionStartTime(Date.now());
    } else {
      finishInterview();
    }
  };

  const handleEndInterview = () => {
    Alert.alert(
      'End Interview?',
      'Are you sure you want to end this practice session early?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'End Session', style: 'destructive', onPress: finishInterview },
      ]
    );
  };

  const finishInterview = async () => {
    recordTimeSpent();
    setLoading(true);
    try {
      const userRole = await getUserRole();
      const sessionId = `session_${Date.now()}`;
      
      // Calculate total duration (minimum 1 second)
      const duration = Math.max(1, Math.round((Date.now() - sessionStartTime) / 1000));
      
      // Create draft session (ratings default to 'practice')
      const defaultRatings: Record<string, 'know' | 'practice'> = {};
      const questionIds: string[] = [];
      
      // Use the slice of questions completed or up to current index
      const completedQuestions = questions.slice(0, currentIndex + 1);
      completedQuestions.forEach((q) => {
        defaultRatings[q.id] = 'practice';
        questionIds.push(q.id);
      });

      const session: InterviewSession = {
        id: sessionId,
        date: new Date().toISOString(),
        role: userRole || 'frontend',
        difficulty: Array.isArray(difficulty) ? (difficulty.join(',') as any) : difficulty,
        questionIds: questionIds,
        duration: duration,
        ratings: defaultRatings,
        score: 0, // initially 0, updated in review
        answers: answersMap,
      };

      await saveSession(session);
      
      navigation.replace('InterviewReview', { sessionId });
    } catch (e) {
      console.error(e);
      Alert.alert('Error', 'Failed to save your session. Please try again.');
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  const currentQuestion = questions[currentIndex];

  return (
    <ScreenWrapper>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        <View style={styles.container}>
          
          {/* Top Header */}
          <View style={styles.header}>
            <TouchableOpacity onPress={handleEndInterview} style={styles.exitButton}>
              <Ionicons name="close" size={24} color={colors.danger} />
            </TouchableOpacity>
            <Text style={[styles.progressText, { color: colors.textSecondary }]}>
              Question {currentIndex + 1} of {questions.length}
            </Text>
            <View style={{ width: 40 }} />
          </View>

          {/* Timers Row */}
          <View style={styles.timerRow}>
            {phase === 'prep' ? (
              <View style={styles.timerWrapper}>
                <Text style={[styles.timerTitle, { color: colors.textSecondary }]}>Prep Timer</Text>
                <Timer duration={30} isRunning={phase === 'prep'} onTimeUp={handleSkipPrep} />
              </View>
            ) : (
              <View style={styles.timerWrapper}>
                <Text style={[styles.timerTitle, { color: colors.textSecondary }]}>Response Timer</Text>
                <Timer isRunning={phase === 'answering'} />
              </View>
            )}
          </View>

          {/* Scrollable Question + Answer Area */}
          <ScrollView
            style={styles.scrollArea}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            automaticallyAdjustKeyboardInsets={true}
            contentContainerStyle={styles.scrollContent}
          >
            {/* Question Card */}
            <QuestionCard question={currentQuestion} />

            {/* Answer Panel — only during answering phase */}
            {phase === 'answering' && (
              <AnswerPanel
                questionId={currentQuestion.id}
                initialAnswer={answersMap[currentQuestion.id]}
                onAnswerChange={(answer) => {
                  setAnswersMap((prev) => ({ ...prev, [answer.questionId]: answer }));
                }}
              />
            )}
          </ScrollView>

          {/* Footer Actions */}
          <View style={styles.footer}>
            {phase === 'prep' ? (
              <Button
                title="Start Answering Now"
                onPress={handleSkipPrep}
                style={styles.actionButton}
                icon={<Ionicons name="mic" size={18} color="#ffffff" />}
              />
            ) : (
              <Button
                title={currentIndex === questions.length - 1 ? 'Finish Interview' : 'Next Question'}
                onPress={handleNextQuestion}
                style={styles.actionButton}
                icon={
                  <Ionicons
                    name={currentIndex === questions.length - 1 ? 'checkmark-circle' : 'arrow-forward'}
                    size={18}
                    color="#ffffff"
                  />
                }
              />
            )}
          </View>
        </View>
      </KeyboardAvoidingView>
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
    paddingHorizontal: 20,
    maxWidth: 800,
    width: '100%',
    alignSelf: 'center',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
  },
  exitButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  progressText: {
    fontSize: 14,
    fontWeight: '700',
  },
  timerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 16,
  },
  timerWrapper: {
    alignItems: 'center',
    gap: 4,
  },
  timerTitle: {
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  cardContainer: {
    flex: 1,
    marginBottom: 20,
  },
  scrollArea: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 12,
  },
  footer: {
    paddingBottom: 40,
    paddingTop: 10,
  },
  actionButton: {
    width: '100%',
  },
});

export default InterviewSessionScreen;
