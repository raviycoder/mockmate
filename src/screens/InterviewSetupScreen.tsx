import React, { useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity } from 'react-native';
import ScreenWrapper from '../components/ui/ScreenWrapper';
import { useTheme } from '../components/ui/ThemeContext';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import Button from '../components/ui/Button';
import { Ionicons } from '@expo/vector-icons';

type Props = NativeStackScreenProps<RootStackParamList, 'InterviewSetup'>;

const DIFFICULTIES = [
  { key: 'easy', label: 'Easy', desc: 'Fundamentals and core language behaviors', color: '#10b981' },
  { key: 'medium', label: 'Medium', desc: 'Common patterns, architectures, and algorithms', color: '#f59e0b' },
  { key: 'hard', label: 'Hard', desc: 'Complex optimizations, deep systems, and trade-offs', color: '#ef4444' },
  { key: 'mixed', label: 'Mixed', desc: 'A varied test of easy, medium, and hard questions', color: '#6366f1' },
];

const QUESTION_COUNTS = [5, 10, 15];

const InterviewSetupScreen: React.FC<Props> = ({ navigation }) => {
  const { colors } = useTheme();
  const [selectedDifficulties, setSelectedDifficulties] = useState<string[]>(['mixed']);
  const [count, setCount] = useState<number>(5);

  const toggleDifficulty = (key: string) => {
    if (key === 'mixed') {
      setSelectedDifficulties(['mixed']);
      return;
    }

    const withoutMixed = selectedDifficulties.filter((k) => k !== 'mixed');
    let next: string[];
    if (withoutMixed.includes(key)) {
      next = withoutMixed.filter((k) => k !== key);
    } else {
      next = [...withoutMixed, key];
    }

    if (next.length === 0) {
      setSelectedDifficulties(['mixed']);
    } else {
      setSelectedDifficulties(next);
    }
  };

  const handleStart = () => {
    navigation.navigate('InterviewSession', {
      difficulty: selectedDifficulties.length === 1 ? selectedDifficulties[0] : (selectedDifficulties as any),
      questionCount: count,
    });
  };

  return (
    <ScreenWrapper>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Setup Interview</Text>
          <View style={{ width: 40 }} />
        </View>

        {/* Content */}
        <View style={styles.content}>
          {/* Difficulty Pick */}
          <View style={styles.sectionHeaderRow}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Choose Difficulty</Text>
            <Text style={[styles.multiSelectBadge, { color: colors.primary }]}>Multi-Select</Text>
          </View>
          <View style={styles.diffContainer}>
            {DIFFICULTIES.map((diff) => {
              const isSelected = selectedDifficulties.includes(diff.key);
              return (
                <TouchableOpacity
                  key={diff.key}
                  style={[
                    styles.diffCard,
                    {
                      backgroundColor: colors.card,
                      borderColor: isSelected ? diff.color : colors.border,
                      borderWidth: isSelected ? 2.5 : 1,
                    },
                  ]}
                  activeOpacity={0.8}
                  onPress={() => toggleDifficulty(diff.key)}
                >
                  <View style={styles.diffHeader}>
                    <Text style={[styles.diffLabel, { color: colors.text }]}>{diff.label}</Text>
                    {isSelected && (
                      <Ionicons name="checkmark-circle" size={18} color={diff.color} />
                    )}
                  </View>
                  <Text style={[styles.diffDesc, { color: colors.textSecondary }]}>{diff.desc}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Question Count Pick */}
          <Text style={[styles.sectionTitle, { color: colors.text, marginTop: 24 }]}>Number of Questions</Text>
          <View style={styles.countRow}>
            {QUESTION_COUNTS.map((cnt) => {
              const isSelected = count === cnt;
              return (
                <TouchableOpacity
                  key={cnt}
                  style={[
                    styles.countPill,
                    {
                      backgroundColor: isSelected ? colors.primary : colors.card,
                      borderColor: isSelected ? colors.primary : colors.border,
                    },
                  ]}
                  activeOpacity={0.8}
                  onPress={() => setCount(cnt)}
                >
                  <Text
                    style={[
                      styles.countText,
                      { color: isSelected ? '#ffffff' : colors.text },
                    ]}
                  >
                    {cnt} Questions
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Button title="Start Practice Session" onPress={handleStart} style={styles.startButton} />
        </View>
      </View>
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
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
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
  content: {
    flex: 1,
    paddingTop: 10,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  multiSelectBadge: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  diffContainer: {
    gap: 12,
  },
  diffCard: {
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.02,
    shadowRadius: 4,
    elevation: 1,
  },
  diffHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  diffLabel: {
    fontSize: 16,
    fontWeight: '700',
  },
  diffDesc: {
    fontSize: 12,
    lineHeight: 16,
  },
  countRow: {
    flexDirection: 'row',
    gap: 10,
  },
  countPill: {
    flex: 1,
    height: 48,
    borderRadius: 14,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.02,
    shadowRadius: 4,
    elevation: 1,
  },
  countText: {
    fontSize: 14,
    fontWeight: '700',
  },
  footer: {
    paddingBottom: 40,
    paddingTop: 16,
  },
  startButton: {
    width: '100%',
  },
});

export default InterviewSetupScreen;
