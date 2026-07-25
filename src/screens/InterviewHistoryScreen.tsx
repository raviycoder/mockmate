import React, { useCallback, useState } from 'react';
import { StyleSheet, View, Text, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import ScreenWrapper from '../components/ui/ScreenWrapper';
import { useTheme } from '../components/ui/ThemeContext';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { getSessions } from '../database/db';
import { InterviewSession, Question } from '../types';
import questionsData from '../data/questions.json';
import { Ionicons } from '@expo/vector-icons';
import Badge from '../components/ui/Badge';

const InterviewHistoryScreen: React.FC = () => {
  const { colors } = useTheme();
  const navigation = useNavigation();

  const [sessions, setSessions] = useState<InterviewSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedSessionId, setExpandedSessionId] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      let isMounted = true;
      const loadHistory = async () => {
        try {
          const data = await getSessions();
          if (isMounted) setSessions(data);
        } catch (e) {
          console.error(e);
        } finally {
          if (isMounted) setLoading(false);
        }
      };
      loadHistory();
      return () => {
        isMounted = false;
      };
    }, [])
  );

  const getQuestionText = (qId: string): string => {
    const q = (questionsData as Question[]).find((item) => item.id === qId);
    return q ? q.question : 'Unknown Question';
  };

  const getQuestionCategory = (qId: string): string => {
    const q = (questionsData as Question[]).find((item) => item.id === qId);
    return q ? q.category : 'General';
  };

  const formatDate = (isoString: string) => {
    const d = new Date(isoString);
    return d.toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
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

  return (
    <ScreenWrapper>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Practice History</Text>
        <View style={{ width: 40 }} />
      </View>

      <FlatList
        data={sessions}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => {
          const isExpanded = expandedSessionId === item.id;
          return (
            <View style={[styles.sessionCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <TouchableOpacity
                style={styles.cardHeader}
                onPress={() => setExpandedSessionId(isExpanded ? null : item.id)}
                activeOpacity={0.7}
              >
                <View style={styles.headerLeft}>
                  <Text style={[styles.sessionDate, { color: colors.textSecondary }]}>{formatDate(item.date)}</Text>
                  <View style={styles.badgeRow}>
                    <Badge label={item.difficulty} type="difficulty" difficulty={item.difficulty as any} />
                    <Text style={[styles.qCount, { color: colors.textSecondary }]}>
                      {item.questionIds.length} {item.questionIds.length === 1 ? 'question' : 'questions'}
                    </Text>
                  </View>
                </View>
                <View style={styles.headerRight}>
                  <View style={styles.scoreContainer}>
                    <Text style={[styles.scoreNumber, { color: colors.primary }]}>{item.score}%</Text>
                    <Text style={[styles.scoreLabel, { color: colors.textSecondary }]}>Score</Text>
                  </View>
                  <Ionicons
                    name={isExpanded ? 'chevron-up' : 'chevron-down'}
                    size={18}
                    color={colors.textSecondary}
                  />
                </View>
              </TouchableOpacity>

              {isExpanded && (
                <View style={[styles.expandedDetails, { borderTopColor: colors.border }]}>
                  <Text style={[styles.detailsTitle, { color: colors.text }]}>Session Details</Text>
                  <View style={styles.detailMetaRow}>
                    <Text style={[styles.detailMetaLabel, { color: colors.textSecondary }]}>Total Duration: </Text>
                    <Text style={[styles.detailMetaVal, { color: colors.text }]}>{formatDuration(item.duration)}</Text>
                  </View>

                  <Text style={[styles.detailsTitle, { color: colors.text, marginTop: 14, marginBottom: 8 }]}>
                    Question Ratings
                  </Text>
                  <View style={styles.questionsList}>
                    {item.questionIds.map((qId, index) => {
                      const rating = item.ratings[qId] || 'practice';
                      return (
                        <View key={qId} style={[styles.qRow, { borderBottomColor: colors.border + '30' }]}>
                          <View style={styles.qRowHeader}>
                            <Text style={[styles.qIndex, { color: colors.primary }]}>Q{index + 1}</Text>
                            <Badge label={getQuestionCategory(qId)} type="category" />
                            <View style={styles.qRating}>
                              <Ionicons
                                name={rating === 'know' ? 'checkmark-circle' : 'alert-circle'}
                                size={14}
                                color={rating === 'know' ? colors.success : colors.danger}
                              />
                              <Text
                                style={[
                                  styles.ratingText,
                                  { color: rating === 'know' ? colors.success : colors.danger },
                                ]}
                              >
                                {rating === 'know' ? 'Know' : 'Practice'}
                              </Text>
                            </View>
                          </View>
                          <Text style={[styles.qText, { color: colors.text }]}>{getQuestionText(qId)}</Text>
                        </View>
                      );
                    })}
                  </View>
                </View>
              )}
            </View>
          );
        }}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="time-outline" size={48} color={colors.textSecondary} />
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              You haven't completed any interviews yet.
            </Text>
          </View>
        }
      />
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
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
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
  },
  listContent: {
    padding: 20,
    gap: 16,
  },
  sessionCard: {
    borderRadius: 20,
    borderWidth: 1,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.02,
    shadowRadius: 4,
    elevation: 1,
  },
  cardHeader: {
    flexDirection: 'row',
    padding: 16,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerLeft: {
    flex: 1,
  },
  sessionDate: {
    fontSize: 11,
    fontWeight: '600',
    marginBottom: 6,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  qCount: {
    fontSize: 12,
    fontWeight: '600',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  scoreContainer: {
    alignItems: 'flex-end',
  },
  scoreNumber: {
    fontSize: 18,
    fontWeight: '800',
  },
  scoreLabel: {
    fontSize: 10,
    fontWeight: '600',
  },
  expandedDetails: {
    borderTopWidth: 1,
    padding: 16,
  },
  detailsTitle: {
    fontSize: 13,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  detailMetaRow: {
    flexDirection: 'row',
  },
  detailMetaLabel: {
    fontSize: 13,
    fontWeight: '600',
  },
  detailMetaVal: {
    fontSize: 13,
    fontWeight: '700',
  },
  questionsList: {
    gap: 12,
  },
  qRow: {
    borderBottomWidth: 1,
    paddingBottom: 10,
    marginBottom: 4,
  },
  qRowHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  qIndex: {
    fontSize: 13,
    fontWeight: '800',
  },
  qRating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginLeft: 'auto',
  },
  ratingText: {
    fontSize: 12,
    fontWeight: '700',
  },
  qText: {
    fontSize: 14,
    lineHeight: 18,
    paddingLeft: 4,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
  },
  emptyText: {
    fontSize: 15,
    marginTop: 12,
    textAlign: 'center',
    paddingHorizontal: 40,
  },
});

export default InterviewHistoryScreen;
