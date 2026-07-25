import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import ScreenWrapper from '../components/ui/ScreenWrapper';
import { useRoute, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../components/ui/ThemeContext';
import { RootStackParamList } from '../navigation/types';
import { QuizResult, QuizQuestion } from '../types';
import { getQuizResults } from '../database/db';
import questionsData from '../data/questions.json';

type QuizResultRouteProp = {
  key: string;
  name: 'QuizResult';
  params: { resultId: string; justCompleted?: boolean };
};

type QuizResultNavigationProp = NativeStackNavigationProp<RootStackParamList, 'QuizResult'>;

const QuizResultScreen: React.FC = () => {
  const { colors, isDark } = useTheme();
  const route = useRoute<QuizResultRouteProp>();
  const navigation = useNavigation<QuizResultNavigationProp>();
  const { resultId, justCompleted } = route.params;

  const [result, setResult] = useState<QuizResult | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchResult = async () => {
      try {
        const results = await getQuizResults();
        const current = results.find(r => r.id === resultId);
        if (current) setResult(current);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchResult();
  }, [resultId]);

  if (loading || !result) {
    return (
      <ScreenWrapper style={{ justifyContent: 'center' }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </ScreenWrapper>
    );
  }

  const handleHome = () => {
    navigation.navigate('MainTabs', { screen: 'Home' });
  };

  const handleRetry = () => {
    // Navigate straight to session with same config
    navigation.replace('QuizSession', { config: result.config });
  };

  let performanceTitle = 'Keep Practicing 📚';
  if (result.score >= 90) performanceTitle = 'Excellent! 🏆';
  else if (result.score >= 70) performanceTitle = 'Good Work 👍';

  return (
    <ScreenWrapper>
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <TouchableOpacity style={styles.headerButton} onPress={handleHome}>
          <Ionicons name="close" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Quiz Results</Text>
        <View style={styles.headerButton} /> 
      </View>

      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.scoreSection}>
          <View style={[styles.scoreCircle, { borderColor: colors.primary, backgroundColor: colors.primary + '10' }]}>
            <Text style={[styles.scoreValue, { color: colors.primary }]}>{result.score}%</Text>
            <Text style={[styles.scoreLabel, { color: colors.textSecondary }]}>Score</Text>
          </View>
          <Text style={[styles.performanceTitle, { color: colors.text }]}>{performanceTitle}</Text>
          
          <View style={styles.statsRow}>
            <View style={[styles.statBadge, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Ionicons name="help-circle" size={16} color={colors.textSecondary} />
              <Text style={[styles.statText, { color: colors.text }]}>{result.config.questionCount} Questions</Text>
            </View>
            <View style={[styles.statBadge, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Ionicons name="bar-chart" size={16} color={colors.textSecondary} />
              <Text style={[styles.statText, { color: colors.text }]}>{result.config.difficulty}</Text>
            </View>
          </View>
        </View>

        <View style={styles.actionsRow}>
          <TouchableOpacity 
            style={[styles.actionButton, { backgroundColor: colors.card, borderColor: colors.border }]}
            onPress={handleHome}
          >
            <Text style={[styles.actionButtonText, { color: colors.text }]}>Go Home</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.actionButton, styles.primaryButton, { backgroundColor: colors.primary }]}
            onPress={handleRetry}
          >
            <Text style={styles.primaryButtonText}>Try Again</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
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
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  headerButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  container: {
    padding: 20,
  },
  scoreSection: {
    alignItems: 'center',
    paddingVertical: 30,
  },
  scoreCircle: {
    width: 140,
    height: 140,
    borderRadius: 70,
    borderWidth: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  scoreValue: {
    fontSize: 36,
    fontWeight: '800',
  },
  scoreLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginTop: 4,
  },
  performanceTitle: {
    fontSize: 24,
    fontWeight: '800',
    marginBottom: 20,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  statBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 1,
  },
  statText: {
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 16,
    marginTop: 10,
  },
  actionButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
  },
  actionButtonText: {
    fontSize: 16,
    fontWeight: '700',
  },
  primaryButton: {
    borderWidth: 0,
  },
  primaryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
});

export default QuizResultScreen;
