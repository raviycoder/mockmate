import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch } from 'react-native';
import ScreenWrapper from '../components/ui/ScreenWrapper';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../components/ui/ThemeContext';
import { RootStackParamList } from '../navigation/types';
import { QuizConfig } from '../types';

type QuizSetupNavigationProp = NativeStackNavigationProp<RootStackParamList, 'MainTabs'>;

const difficulties = [
  { id: 'easy', label: 'Easy' },
  { id: 'medium', label: 'Medium' },
  { id: 'hard', label: 'Hard' },
  { id: 'mixed', label: 'Mixed' },
];

const questionCounts = [5, 10, 15, 20];
const timeLimits = [15, 30, 45, 60];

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
  const { colors, isDark } = useTheme();
  const navigation = useNavigation<QuizSetupNavigationProp>();

  const [config, setConfig] = useState<QuizConfig>({
    difficulty: 'mixed',
    category: 'all',
    questionCount: 10,
    timeLimitSecs: 30,
    includePremium: false,
  });

  const updateConfig = (key: keyof QuizConfig, value: any) => {
    setConfig(prev => ({ ...prev, [key]: value }));
  };

  const handleStart = () => {
    navigation.navigate('QuizSession', { config });
  };

  const OptionSelector = ({ 
    title, 
    options, 
    selectedValue, 
    onSelect, 
    horizontal = true 
  }: any) => (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color: colors.text }]}>{title}</Text>
      <ScrollView 
        horizontal={horizontal} 
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={horizontal ? styles.optionsRow : styles.optionsGrid}
      >
        {options.map((opt: any) => {
          const isSelected = selectedValue === (opt.id || opt);
          const label = opt.label || `${opt}${title.includes('Time') ? 's' : ''}`;
          
          return (
            <TouchableOpacity
              key={opt.id || opt}
              style={[
                styles.optionButton,
                { 
                  backgroundColor: isSelected ? colors.primary : colors.card,
                  borderColor: isSelected ? colors.primary : colors.border,
                  width: horizontal ? 'auto' : '48%',
                  marginBottom: horizontal ? 0 : 8,
                }
              ]}
              onPress={() => onSelect(opt.id || opt)}
            >
              <Text style={[
                styles.optionText,
                { color: isSelected ? '#fff' : colors.text }
              ]}>
                {label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );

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

        <OptionSelector
          title="Topic / Category"
          options={categories}
          selectedValue={config.category}
          onSelect={(val: any) => updateConfig('category', val)}
          horizontal={false}
        />

        <OptionSelector
          title="Difficulty"
          options={difficulties}
          selectedValue={config.difficulty}
          onSelect={(val: any) => updateConfig('difficulty', val)}
        />

        <OptionSelector
          title="Number of Questions"
          options={questionCounts}
          selectedValue={config.questionCount}
          onSelect={(val: any) => updateConfig('questionCount', val)}
        />

        <OptionSelector
          title="Time Limit (per question)"
          options={timeLimits}
          selectedValue={config.timeLimitSecs}
          onSelect={(val: any) => updateConfig('timeLimitSecs', val)}
        />

        <View style={[styles.inlineFooter, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.summaryContainer}>
            <Ionicons name="time-outline" size={20} color={colors.textSecondary} />
            <Text style={[styles.summaryText, { color: colors.textSecondary }]}>
              Est. Time: {Math.ceil((config.questionCount * config.timeLimitSecs) / 60)} mins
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
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 12,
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
