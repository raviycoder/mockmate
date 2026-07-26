import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import ScreenWrapper from '../components/ui/ScreenWrapper';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../components/ui/ThemeContext';
import { RootStackParamList } from '../navigation/types';
import { QuizResult } from '../types';
import { getQuizResults } from '../database/db';

type QuizHistoryNavigationProp = NativeStackNavigationProp<RootStackParamList, 'QuizHistory'>;

const QuizHistoryScreen: React.FC = () => {
  const { colors, isDark } = useTheme();
  const navigation = useNavigation<QuizHistoryNavigationProp>();
  const [results, setResults] = useState<QuizResult[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchResults = async () => {
      try {
        const res = await getQuizResults();
        setResults(res);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchResults();
  }, []);

  const formatDate = (isoString: string) => {
    const d = new Date(isoString);
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const renderItem = ({ item }: { item: QuizResult }) => (
    <TouchableOpacity 
      style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
      onPress={() => navigation.navigate('QuizResult', { resultId: item.id })}
    >
      <View style={styles.cardHeader}>
        <Text style={[styles.cardDate, { color: colors.textSecondary }]}>{formatDate(item.date)}</Text>
        <Text style={[
          styles.cardScore, 
          { color: item.score >= 70 ? colors.success : item.score >= 50 ? colors.warning : colors.danger }
        ]}>
          {item.score}%
        </Text>
      </View>
      <View style={styles.cardBody}>
        <View style={styles.tag}>
          <Text style={[styles.tagText, { color: colors.text }]}>{item.config.category}</Text>
        </View>
        <View style={styles.tag}>
          <Text style={[styles.tagText, { color: colors.text }]}>{item.config.difficulty}</Text>
        </View>
        <View style={styles.tag}>
          <Text style={[styles.tagText, { color: colors.text }]}>{item.config.questionCount} Qs</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <ScreenWrapper>
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Quiz History</Text>
        <View style={styles.backButton} />
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : results.length === 0 ? (
        <View style={styles.center}>
          <Ionicons name="flash-outline" size={64} color={colors.border} />
          <Text style={[styles.emptyText, { color: colors.textSecondary }]}>No quiz history yet.</Text>
          <TouchableOpacity 
            style={[styles.startButton, { backgroundColor: colors.primary }]}
            onPress={() => navigation.navigate('MainTabs', { screen: 'QuizSetup' } as any)}
          >
            <Text style={styles.startButtonText}>Take a Quiz</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={results}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContainer}
        />
      )}
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  backButton: { width: 40, height: 40, justifyContent: 'center' },
  headerTitle: { fontSize: 18, fontWeight: '700' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  emptyText: { fontSize: 16, marginTop: 16, marginBottom: 24 },
  startButton: { paddingVertical: 12, paddingHorizontal: 24, borderRadius: 12 },
  startButtonText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  listContainer: { padding: 20, gap: 16 },
  card: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  cardDate: { fontSize: 14, fontWeight: '500' },
  cardScore: { fontSize: 20, fontWeight: '800' },
  cardBody: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tag: {
    backgroundColor: '#00000010', // fallback, ideally use colors
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  tagText: { fontSize: 12, fontWeight: '600', textTransform: 'capitalize' },
});

export default QuizHistoryScreen;
