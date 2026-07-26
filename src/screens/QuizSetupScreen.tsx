import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import ScreenWrapper from '../components/ui/ScreenWrapper';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../components/ui/ThemeContext';
import { RootStackParamList } from '../navigation/types';
import { QuizConfig } from '../types';
import { getQuizTimerPreference } from '../storage/preferences';

type QuizSetupNavigationProp = NativeStackNavigationProp<RootStackParamList, 'MainTabs'>;

const difficulties = [
  { id: 'mixed', label: 'Mixed (All)' },
  { id: 'easy', label: 'Easy' },
  { id: 'medium', label: 'Medium' },
  { id: 'hard', label: 'Hard' },
];

const questionCounts = [5, 10, 15, 20];

// The primary categories we want to expose
const categories = [
  { id: 'all', label: 'All Topics' },
  { id: 'javascript', label: 'JavaScript' },
  { id: 'react', label: 'React' },
  { id: 'nextjs', label: 'Next.js' },
  { id: 'typescript', label: 'TypeScript' },
  { id: 'html', label: 'HTML' },
  { id: 'css', label: 'CSS' },
  { id: 'nodejs', label: 'Node.js' },
  { id: 'express', label: 'Express' },
  { id: 'api', label: 'API Design' },
  { id: 'sql', label: 'SQL' },
  { id: 'mongodb', label: 'MongoDB' },
  { id: 'system-design', label: 'System Design' },
  { id: 'git', label: 'Git' },
  { id: 'cs-fundamentals', label: 'CS Fundamentals' },
];

const QuizSetupScreen: React.FC = () => {
  const { colors } = useTheme();
  const navigation = useNavigation<QuizSetupNavigationProp>();

  const [selectedCategories, setSelectedCategories] = useState<string[]>(['all']);
  const [selectedDifficulties, setSelectedDifficulties] = useState<string[]>(['mixed']);
  const [questionCount, setQuestionCount] = useState<number>(10);
  const [timerSecs, setTimerSecs] = useState<number>(30);

  // Load timer setting on screen focus
  useFocusEffect(
    useCallback(() => {
      getQuizTimerPreference().then((sec) => setTimerSecs(sec));
    }, [])
  );

  const toggleCategory = (catId: string) => {
    if (catId === 'all') {
      setSelectedCategories(['all']);
      return;
    }

    const currentWithoutAll = selectedCategories.filter((c) => c !== 'all');
    let next: string[];
    if (currentWithoutAll.includes(catId)) {
      next = currentWithoutAll.filter((c) => c !== catId);
    } else {
      next = [...currentWithoutAll, catId];
    }

    if (next.length === 0) {
      setSelectedCategories(['all']);
    } else {
      setSelectedCategories(next);
    }
  };

  const toggleDifficulty = (diffId: string) => {
    if (diffId === 'mixed') {
      setSelectedDifficulties(['mixed']);
      return;
    }

    const currentWithoutMixed = selectedDifficulties.filter((d) => d !== 'mixed');
    let next: string[];
    if (currentWithoutMixed.includes(diffId)) {
      next = currentWithoutMixed.filter((d) => d !== diffId);
    } else {
      next = [...currentWithoutMixed, diffId];
    }

    if (next.length === 0) {
      setSelectedDifficulties(['mixed']);
    } else {
      setSelectedDifficulties(next);
    }
  };

  const handleStart = () => {
    const config: QuizConfig = {
      category: selectedCategories.length === 1 ? selectedCategories[0] : selectedCategories,
      difficulty: (selectedDifficulties.length === 1 ? selectedDifficulties[0] : selectedDifficulties) as any,
      questionCount,
      timeLimitSecs: timerSecs,
      includePremium: false,
    };
    navigation.navigate('QuizSession', { config });
  };

  return (
    <ScreenWrapper edges={['bottom', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View style={[styles.iconContainer, { backgroundColor: colors.primary + '20' }]}>
            <Ionicons name="flash" size={32} color={colors.primary} />
          </View>
          <Text style={[styles.title, { color: colors.text }]}>Quick Quiz</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Test your knowledge with multiple choice questions.
          </Text>
        </View>

        {/* Multi-Select Topic / Category */}
        <View style={styles.section}>
          <View style={styles.sectionHeaderRow}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Topic / Category</Text>
            <Text style={[styles.multiSelectBadge, { color: colors.primary }]}>Multi-Select</Text>
          </View>
          <View style={styles.optionsGrid}>
            {categories.map((cat) => {
              const isSelected = selectedCategories.includes(cat.id);
              return (
                <TouchableOpacity
                  key={cat.id}
                  style={[
                    styles.optionButton,
                    {
                      backgroundColor: isSelected ? colors.primary : colors.card,
                      borderColor: isSelected ? colors.primary : colors.border,
                      width: '48%',
                      marginBottom: 8,
                    },
                  ]}
                  onPress={() => toggleCategory(cat.id)}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.optionText, { color: isSelected ? '#fff' : colors.text }]}>
                    {cat.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Multi-Select Difficulty */}
        <View style={styles.section}>
          <View style={styles.sectionHeaderRow}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Difficulty</Text>
            <Text style={[styles.multiSelectBadge, { color: colors.primary }]}>Multi-Select</Text>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.optionsRow}>
            {difficulties.map((diff) => {
              const isSelected = selectedDifficulties.includes(diff.id);
              return (
                <TouchableOpacity
                  key={diff.id}
                  style={[
                    styles.optionButton,
                    {
                      backgroundColor: isSelected ? colors.primary : colors.card,
                      borderColor: isSelected ? colors.primary : colors.border,
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 6,
                    },
                  ]}
                  onPress={() => toggleDifficulty(diff.id)}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.optionText, { color: isSelected ? '#fff' : colors.text }]}>
                    {diff.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* Single-Select Number of Questions */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { marginBottom: 15, color: colors.text }]}>Number of Questions</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.optionsRow}>
            {questionCounts.map((cnt) => {
              const isSelected = questionCount === cnt;
              return (
                <TouchableOpacity
                  key={cnt}
                  style={[
                    styles.optionButton,
                    {
                      backgroundColor: isSelected ? colors.primary : colors.card,
                      borderColor: isSelected ? colors.primary : colors.border,
                    },
                  ]}
                  onPress={() => setQuestionCount(cnt)}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.optionText, { color: isSelected ? '#fff' : colors.text }]}>
                    {cnt} Questions
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* Footer Summary & Start */}
        <View style={[styles.inlineFooter, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.summaryContainer}>
            <Ionicons name="time-outline" style={{marginBottom:10}} size={20} color={colors.textSecondary} />
            <Text style={[styles.summaryText, { color: colors.textSecondary, }]}>
              Est. Time{"\n"} 
              {Math.ceil((questionCount * timerSecs) / 60)} mins ({timerSecs}s/Q)
            </Text>
          </View>
          <TouchableOpacity
            style={[styles.startButton, { backgroundColor: colors.primary }]}
            onPress={handleStart}
          >
            <Text style={styles.startButtonText}>Start Quiz</Text>
            <Ionicons name="arrow-forward" size={20} color="#fff" />
          </TouchableOpacity>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    padding: 20,
    paddingBottom: 40,
    maxWidth: 800,
    width: '100%',
    alignSelf: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 30,
    marginTop: 10,
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    textAlign: 'center',
    paddingHorizontal: 20,
    lineHeight: 22,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
  },
  multiSelectBadge: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  checkIcon: {
    marginLeft: 4,
  },
  optionsRow: {
    flexDirection: 'row',
    gap: 10,
    paddingRight: 20,
  },
  optionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  optionButton: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionText: {
    fontSize: 15,
    fontWeight: '600',
  },
  inlineFooter: {
    marginTop: 12,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  summaryContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  summaryText: {
    fontSize: 14,
    fontWeight: '600',    
  },
  startButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 14,
  },
  startButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
});

export default QuizSetupScreen;
