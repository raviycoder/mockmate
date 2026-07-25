import React, { useEffect, useState } from 'react';
import { StyleSheet, View, Text, ScrollView, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import ScreenWrapper from '../components/ui/ScreenWrapper';
import { useTheme } from '../components/ui/ThemeContext';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { getSessions, getDB, incrementWeakTopic, decrementWeakTopic } from '../database/db';
import { updateStreak } from '../storage/preferences';
import questionsData from '../data/questions.json';
import { Question, InterviewSession } from '../types';
import Button from '../components/ui/Button';
import AchievementCelebration from '../components/ui/AchievementCelebration';
import AnswerPanel from '../components/ui/AnswerPanel';
import Badge from '../components/ui/Badge';
import { Ionicons } from '@expo/vector-icons';

type Props = NativeStackScreenProps<RootStackParamList, 'InterviewReview'>;

const InterviewReviewScreen: React.FC<Props> = ({ route, navigation }) => {
  const { sessionId } = route.params;
  const { colors } = useTheme();

  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState<InterviewSession | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [ratings, setRatings] = useState<Record<string, 'know' | 'practice'>>({});
  const [showCelebration, setShowCelebration] = useState(false);

  useEffect(() => {
    const loadSessionDetails = async () => {
      try {
        const sessions = await getSessions();
        const activeSession = sessions.find((s) => s.id === sessionId);

        if (!activeSession) {
          Alert.alert('Error', 'Session not found.', [{ text: 'Go Home', onPress: () => navigation.navigate('MainTabs', { screen: 'Home' }) }]);
          return;
        }

        setSession(activeSession);
        setRatings(activeSession.ratings);

        // Fetch corresponding questions
        const ids = new Set(activeSession.questionIds);
        const matched = (questionsData as Question[]).filter((q) => ids.has(q.id));
        setQuestions(matched);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };

    loadSessionDetails();
  }, [sessionId]);

  const handleRateQuestion = (qId: string, rating: 'know' | 'practice') => {
    setRatings((prev) => ({
      ...prev,
      [qId]: rating,
    }));
  };

  const handleSaveReview = async () => {
    if (!session) return;
    setLoading(true);

    try {
      // Calculate score
      const totalQuestions = session.questionIds.length;
      const knowCount = Object.values(ratings).filter((r) => r === 'know').length;
      const score = Math.round((knowCount / totalQuestions) * 100);

      // Update in database
      const db = await getDB();
      await db.runAsync(
        'UPDATE sessions SET ratings = ?, score = ? WHERE id = ?;',
        [JSON.stringify(ratings), score, sessionId]
      );

      // Update weak topics
      for (const question of questions) {
        const previousRating = session.ratings[question.id];
        const newRating = ratings[question.id];

        if (newRating === 'practice') {
          // Increment weak topics if it wasn't flagged before
          if (previousRating !== 'practice') {
            await incrementWeakTopic(question.category);
          }
        } else if (newRating === 'know') {
          // Decrement weak topics if it was previously flagged
          if (previousRating === 'practice') {
            await decrementWeakTopic(question.category);
          }
        }
      }

      // Update active practice streak
      await updateStreak();

      setLoading(false);

      // Only show celebration when user got 80% or more correct
      if (score >= 80) {
        setShowCelebration(true);
      } else {
        // Navigate directly to Home without celebration
        navigation.reset({
          index: 0,
          routes: [{ name: 'MainTabs' }],
        });
      }
    } catch (e) {
      console.error(e);
      Alert.alert('Error', 'Failed to update review scores. Please try again.');
      setLoading(false);
    }
  };

  const handleFinishReview = () => {
    setShowCelebration(false);
    // Reset back to Home main dashboard
    navigation.reset({
      index: 0,
      routes: [{ name: 'MainTabs' }],
    });
  };

  const formatDuration = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remainingSecs = secs % 60;
    if (mins === 0) return `${remainingSecs}s`;
    return `${mins}m ${remainingSecs}s`;
  };

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!session) return null;

  return (
    <ScreenWrapper>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        {/* Header Summary */}
        <View style={styles.header}>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Session Summary</Text>
          <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
            Review your answers and rate your performance for each question to save your progress.
          </Text>
        </View>

        {/* Stats card */}
        <View style={[styles.statsCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.statItem}>
            <Text style={[styles.statNumber, { color: colors.primary }]}>{session.questionIds.length}</Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Questions</Text>
          </View>
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <View style={styles.statItem}>
            <Text style={[styles.statNumber, { color: colors.primary }]}>{formatDuration(session.duration)}</Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Time Spent</Text>
          </View>
        </View>

        {/* Questions list to self-rate */}
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Rate Your Answers</Text>
        <View style={styles.questionsList}>
          {questions.map((question, index) => {
            const currentRating = ratings[question.id] || 'practice';
            return (
              <View
                key={question.id}
                style={[styles.questionRow, { backgroundColor: colors.card, borderColor: colors.border }]}
              >
                <View style={styles.questionHeader}>
                  <Text style={[styles.questionNumber, { color: colors.primary }]}>0{index + 1}</Text>
                  <View style={styles.questionBadges}>
                    <Badge label={question.category} type="category" />
                    <Badge label={question.difficulty} type="difficulty" difficulty={question.difficulty} />
                  </View>
                </View>
                
                <Text style={[styles.questionText, { color: colors.text }]}>{question.question}</Text>

                {/* User's recorded/typed answer (if any) */}
                {session.answers && session.answers[question.id] && (
                  <View style={styles.userAnswerBox}>
                    <Text style={[styles.modelTitle, { color: colors.text }]}>Your Answer:</Text>
                    <AnswerPanel
                      questionId={question.id}
                      initialAnswer={session.answers[question.id]}
                      onAnswerChange={() => {}}
                      readOnly
                    />
                  </View>
                )}

                {/* Model Answer preview */}
                <View style={[styles.modelAnswerBox, { backgroundColor: colors.background }]}>
                  <Text style={[styles.modelTitle, { color: colors.text }]}>Reference Keypoints:</Text>
                  <Text style={[styles.modelText, { color: colors.textSecondary }]}>{question.modelAnswer}</Text>
                </View>

                {/* Rating selection buttons */}
                <View style={styles.ratingButtonsRow}>
                  <TouchableOpacity
                    style={[
                      styles.ratingButton,
                      {
                        backgroundColor: currentRating === 'know' ? colors.success + '20' : 'transparent',
                        borderColor: currentRating === 'know' ? colors.success : colors.border,
                      },
                    ]}
                    onPress={() => handleRateQuestion(question.id, 'know')}
                  >
                    <Ionicons
                      name="checkmark-circle"
                      size={18}
                      color={currentRating === 'know' ? colors.success : colors.textSecondary}
                    />
                    <Text
                      style={[
                        styles.ratingButtonText,
                        { color: currentRating === 'know' ? colors.success : colors.textSecondary },
                      ]}
                    >
                      I Know This
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.ratingButton,
                      {
                        backgroundColor: currentRating === 'practice' ? colors.danger + '20' : 'transparent',
                        borderColor: currentRating === 'practice' ? colors.danger : colors.border,
                      },
                    ]}
                    onPress={() => handleRateQuestion(question.id, 'practice')}
                  >
                    <Ionicons
                      name="alert-circle"
                      size={18}
                      color={currentRating === 'practice' ? colors.danger : colors.textSecondary}
                    />
                    <Text
                      style={[
                        styles.ratingButtonText,
                        { color: currentRating === 'practice' ? colors.danger : colors.textSecondary },
                      ]}
                    >
                      Need Practice
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          })}
        </View>

        {/* Save button */}
        <Button title="Save & Finish Review" onPress={handleSaveReview} style={styles.saveButton} />
        
        <View style={{ height: 30 }} />
      </ScrollView>

      {/* Achievement overlay */}
      <AchievementCelebration visible={showCelebration} onClose={handleFinishReview} />
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    marginBottom: 20,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '800',
    marginBottom: 6,
  },
  headerSubtitle: {
    fontSize: 13,
    lineHeight: 18,
  },
  statsCard: {
    flexDirection: 'row',
    borderRadius: 20,
    borderWidth: 1,
    paddingVertical: 16,
    marginBottom: 24,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statNumber: {
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  divider: {
    width: 1,
    height: '60%',
    alignSelf: 'center',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 12,
  },
  questionsList: {
    gap: 16,
    marginBottom: 24,
  },
  questionRow: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 16,
  },
  questionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    gap: 8,
  },
  questionNumber: {
    fontSize: 15,
    fontWeight: '800',
  },
  questionBadges: {
    flexDirection: 'row',
    gap: 6,
  },
  questionText: {
    fontSize: 15,
    fontWeight: '700',
    lineHeight: 21,
    marginBottom: 12,
  },
  userAnswerBox: {
    marginBottom: 14,
  },
  modelAnswerBox: {

    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
  },
  modelTitle: {
    fontSize: 12,
    fontWeight: '800',
    marginBottom: 4,
  },
  modelText: {
    fontSize: 13,
    lineHeight: 18,
  },
  ratingButtonsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  ratingButton: {
    flex: 1,
    height: 40,
    borderRadius: 10,
    borderWidth: 1.5,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  ratingButtonText: {
    fontSize: 12,
    fontWeight: '700',
  },
  saveButton: {
    width: '100%',
  },
});

export default InterviewReviewScreen;
